import { lengthLabel, weekday, type Day } from '@/lib/booking'
import type { Gear, Space, SpaceInput, Quote, QuoteLine } from './types'

/**
 * 총액을 계산하는 유일한 곳. 화면, 견본, 서버가 모두 이 함수를 쓴다.
 *
 *   공간     = 한 시간 요금(평일·주말) × 시간
 *   인원   = 기준을 넘은 사람 × 인원 추가 요금 (이용 시간과 상관없이 한 번)
 *   물건   = 요금 × 개수 (시간마다면 × 시간)
 */
export type RentOrder = { day: Day | null; minutes: number; people: number; gear: Record<string, number> }

export const won = (amount: number): string => `${amount.toLocaleString('ko-KR')}원`
export const isWeekend = (day: Day): boolean => [0, 6].includes(weekday(day))
/** 그날의 한 시간 요금. 날을 아직 고르지 않았으면 평일 요금 */
export const hourPrice = (space: Pick<SpaceInput, 'price' | 'weekendPrice'>, day: Day | null): number =>
  day && isWeekend(day) ? space.weekendPrice : space.price

/** 30분처럼 한 시간이 안 되는 만큼은 시간에 맞춰 나누고 원 단위로 반올림한다. */
const forHours = (price: number, minutes: number) => Math.round((price * minutes) / 60)

export function quote(space: Space, gear: Gear[], { day, minutes, people, gear: picked }: RentOrder): Quote {
  const hourly = hourPrice(space, day)
  const over = Math.max(0, people - space.basePeople)
  const time = lengthLabel(minutes)
  const lines: QuoteLine[] = [{ label: space.name, detail: `${won(hourly)} × ${time}`, amount: forHours(hourly, minutes) }]
  if (over && space.extraPrice) lines.push({ label: `인원 추가 ${over}명`, detail: `${won(space.extraPrice)} × ${over}명`, amount: space.extraPrice * over })
  for (const item of gear) {
    const count = picked[item.id] ?? 0
    if (count < 1) continue
    const byHour = item.per === 'hour'
    lines.push({
      label: count > 1 ? `${item.name} ${count}개` : item.name,
      detail: [won(item.price), count > 1 && `${count}개`, byHour && time].filter(Boolean).join(' × '),
      amount: byHour ? forHours(item.price * count, minutes) : item.price * count,
    })
  }
  return { lines, total: lines.reduce((sum, { amount }) => sum + amount, 0) }
}

/** 고를 수 없는 시간, 인원, 물건이면 까닭을 준다. 서버와 견본이 저장하기 전에 본다. */
export function orderProblem(space: Space, gear: Gear[], unit: number, { minutes, people, gear: picked }: Omit<RentOrder, 'day'>): string | null {
  if (minutes < space.minMinutes) return `${space.name}은 ${lengthLabel(space.minMinutes)}부터 빌릴 수 있습니다.`
  if (minutes > space.maxMinutes) return `${space.name}은 ${lengthLabel(space.maxMinutes)}까지 빌릴 수 있습니다.`
  if ((minutes - space.minMinutes) % unit) return '이용 시간을 다시 골라 주세요.'
  if (people > space.maxPeople) return `${space.name}은 ${space.maxPeople}명까지 예약할 수 있습니다.`
  for (const [id, count] of Object.entries(picked)) {
    if (!count) continue
    const item = gear.find((one) => one.id === id)
    if (!item) return '현재 빌려주지 않는 물건이 있습니다. 대여 물품을 다시 선택해 주세요.'
    if (count > item.count) return `${item.name}은 ${item.count}개까지 빌릴 수 있습니다.`
  }
  return null
}

/** 고른 물건을 주소에 싣는 모양. { blanket: 2, heater: 1 } → 'blanket.2_heater.1' */
export const gearParam = (picked: Record<string, number>): string =>
  Object.entries(picked).filter(([, count]) => count > 0).map(([id, count]) => `${id}.${count}`).join('_')
/** 주소는 누구나 고칠 수 있으므로 지금 빌려주는 물건과 개수만 남긴다. */
export function readGear(gear: Gear[], value: string | null): Record<string, number> {
  const picked: Record<string, number> = {}
  for (const part of (value ?? '').split('_')) {
    const [id, count] = part.split('.')
    const item = gear.find((one) => one.id === id)
    if (item && Number(count) >= 1) picked[id] = Math.min(item.count, Math.floor(Number(count)))
  }
  return picked
}
