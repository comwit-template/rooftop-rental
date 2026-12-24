import 'server-only'
import { z } from 'zod'
import {
  bookableUntil, dayOf, daysFrom, isDay, joinSlots, kstNow, timeOf, workSpans, type Day, type DaySheet, type Minute, type Now, type Rate,
} from '@/lib/booking'
import { rooftopSchema, weekRates, type Booking, type Rooftop, type Space, type SpaceInput } from '@/lib/rooftop'
import { kstDateTime } from '@/lib/kst'
import { ActionError } from '@/lib/utils'
import { config } from '@/server/config'
import { resourceRepository, siteRepository, slotRepository } from '@/server/repository'
import type { BookingRow } from '@/server/repository/booking'
import type { ResourceInput, ResourceRow } from '@/server/repository/resource'

type SpaceContent = Pick<SpaceInput, 'line' | 'text' | 'image' | 'specs' | 'included'>

export async function readRooftop(): Promise<Rooftop> {
  const content = await siteRepository.find()
  if (!content) throw new ActionError('루프탑 정보가 아직 없어요. 견본을 먼저 옮겨 주세요.')
  return rooftopSchema.parse(JSON.parse(content))
}

const REST = { open: false, opensAt: 540, closesAt: 1260 }
export const presentSpaceInput = (row: ResourceRow, rates: Rate[]): SpaceInput => {
  const on = (day: number) => rates.find((item) => item.day === String(day))
  return {
    ...(JSON.parse(row.content) as SpaceContent),
    name: row.name,
    active: row.active,
    price: on(1)?.price ?? 0,
    weekendPrice: on(6)?.price ?? 0,
    basePeople: row.basePeople,
    maxPeople: row.maxPeople,
    extraPrice: row.extraPrice,
    minMinutes: row.minLength,
    maxMinutes: row.maxLength,
    week: Array.from({ length: 7 }, (_, day) => {
      const rate = on(day)
      return rate ? { open: rate.open, opensAt: rate.opensAt, closesAt: rate.closesAt } : REST
    }),
  }
}

export function presentSpace(row: ResourceRow, rates: Rate[]): Space {
  const { active: _active, ...space } = presentSpaceInput(row, rates)
  return { ...space, id: row.id, slug: row.slug }
}

/** 화면의 공간을 자원 한 줄과 요일마다의 여는 시간·요금으로 바꾼다. 공간은 시간 단위 자원이고 한 번에 한 팀만 쓴다. */
export function toResource(space: SpaceInput): { input: ResourceInput; rates: Rate[] } {
  const { name, active, basePeople, maxPeople, extraPrice, minMinutes, maxMinutes, line, text, image, specs, included } = space
  return {
    rates: weekRates(space),
    input: {
      name, active, unit: 'time', basePeople, maxPeople, extraPrice, minLength: minMinutes, maxLength: maxMinutes,
      content: JSON.stringify({ line, text, image, specs, included } satisfies SpaceContent),
    },
  }
}

export type SheetDetail = DaySheet & {
  /** 막은 시간. id 로 다시 연다. */
  blocks: { id: string; from: Minute; to: Minute; reason: string }[]
  /** from·to 는 준비와 정리까지, start·end 는 손님이 쓰는 시간 */
  rents: { id: string; from: Minute; to: Minute; start: Minute; end: Minute; name: string; status: string; people: number }[]
}

/** 공간마다의 하루를 읽는다. 예약한 사람이 들어 있으므로 손님 화면에는 `publicSheets` 를 거쳐 내보낸다. */
export async function readSheets(rooftop: Rooftop, resourceIds: string[], from: Day, to: Day): Promise<Map<string, SheetDetail[]>> {
  const days = daysFrom(from, to)
  const [rates, taken] = await Promise.all([
    resourceRepository.findRates(resourceIds, days),
    slotRepository.findTaken(resourceIds, from, to),
  ])
  return new Map(
    resourceIds.map((id) => {
      const mine = Map.groupBy(taken.filter((row) => row.resourceId === id), (row) => dayOf(row.slot))
      return [
        id,
        days.map((day) => {
          const rows = mine.get(day) ?? []
          const spans = (key: 'bookingId' | 'blockId') => [...Map.groupBy(rows.filter((row) => row[key]), (row) => row[key]!)]
          const ends = (list: typeof rows) => {
            const minutes = list.map(({ slot }) => timeOf(slot))
            return { from: Math.min(...minutes), to: Math.max(...minutes) + 10 }
          }
          return {
            day,
            windows: workSpans(rooftop.hours, rates.get(id) ?? [], day),
            busy: joinSlots(rows.map(({ slot }) => timeOf(slot))),
            blocks: spans('blockId').map(([blockId, list]) => ({ id: blockId, ...ends(list), reason: list[0].reason ?? '' })),
            rents: spans('bookingId').map(([bookingId, list]) => {
              const { name, status, people, startsAt, endsAt } = list[0].booking!
              const start = timeOf(startsAt)
              return { id: bookingId, ...ends(list), start, end: start + lengthOf(startsAt, endsAt), name, status, people }
            }),
          }
        }),
      ]
    }),
  )
}

/** 두 시각 사이의 분. 자정에 끝나면 끝이 다음 날 00:00 이라 날짜까지 함께 센다. */
const lengthOf = (startsAt: string, endsAt: string) => (Date.parse(`${endsAt}:00Z`) - Date.parse(`${startsAt}:00Z`)) / 60_000

export const publicSheets = (sheets: SheetDetail[]): DaySheet[] => sheets.map(({ day, windows, busy }) => ({ day, windows, busy }))

/** 예약을 받는 기간. 오늘부터 정해 둔 달까지. */
export function bookableRange(rooftop: Rooftop): { now: Now; until: Day } {
  const now = kstNow()
  return { now, until: bookableUntil(now.day, rooftop.booking.months) }
}

export function presentBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    code: row.code,
    spaceId: row.resourceId,
    spaceName: row.resourceName,
    day: dayOf(row.startsAt),
    start: timeOf(row.startsAt),
    minutes: lengthOf(row.startsAt, row.endsAt),
    people: row.people,
    lines: JSON.parse(row.lines) as Booking['lines'],
    total: row.total,
    name: row.name,
    phone: row.phone,
    memo: row.memo,
    answers: JSON.parse(row.answers) as Booking['answers'],
    status: row.status,
    createdLabel: kstDateTime(row.createdAt).slice(0, -3),
  }
}

/** 관리자가 한 번에 고칠 수 있는 날짜 묶음 */
export const dayList = z.array(z.string().refine(isDay)).min(1, '날짜를 골라 주세요.').max(31, '한 번에 31일까지 고칠 수 있어요.')

/** 올린 파일만 저장한다. 다른 사이트의 사진 주소는 받지 않는다. */
export function assertUploaded(value: unknown): void {
  if (Array.isArray(value)) return value.forEach(assertUploaded)
  if (!value || typeof value !== 'object') return
  const base = config.COMWIT_STORAGE_PUBLIC_BASE_URL?.replace(/\/$/, '')
  for (const [key, child] of Object.entries(value)) {
    if ((key === 'url' || key === 'thumb') && typeof child === 'string') {
      if (!base || !child.startsWith(`${base}/`))
        throw new ActionError('올린 사진만 쓸 수 있어요. 사진을 다시 올려 주세요.')
    } else assertUploaded(child)
  }
}

export const pageRequest = z.object({
  page: z.number().int().min(1).max(10000),
  limit: z.number().int().min(1).max(50),
})
export const recordId = z.uuid()

/** 입력 오류는 사람이 읽는 말로, 나머지 오류는 내용을 숨기고 돌려준다. SQL 오류에는 보낸 내용이 섞일 수 있다. */
export async function rooftopAction<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work()
  } catch (error) {
    if (error instanceof ActionError) throw error
    if (error instanceof z.ZodError)
      throw new ActionError(error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    console.error('[rooftop]', error instanceof Error ? error.name : 'UnknownError')
    throw new ActionError('요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.')
  }
}
