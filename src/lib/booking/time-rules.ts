import { addDays, addMonths, monthDays, monthOf, weekday, type Day } from './day'
import { ratesOn, type Rate } from './rates'
import type { Minute, Now, Span } from './time'

/**
 * 시간으로 받는 예약의 규칙. 화면, 견본, 서버가 모두 이 파일로 판단한다.
 *
 *   여는 시간 = 자원이 여는 시간 ∩ 가게가 여는 시간 − 점심시간 − 쉬는 날
 *   차지하는 시간 = 준비 시간 + 쓰는 시간 + 정리 시간
 *   고를 수 있는 시각 = 여는 시간 안에서 끝나고, 차지하는 시간이 앞뒤 예약과 겹치지 않는 시작 시각
 *
 * 하루는 0시부터 24시까지다. 자정을 넘겨 쓰는 예약은 받지 않는다. 여는 시간이 24시에 끝나므로
 * 24:00 에 마치는 예약까지만 고를 수 있고, 서버도 같은 규칙으로 거절한다.
 */
export const MIDNIGHT = 1440
export type WeekHour = { open: boolean; opensAt: Minute; closesAt: Minute; lunch?: boolean }
export type OpeningHours = {
  /** 일요일부터 토요일까지 일곱 줄 */
  week: WeekHour[]
  /** 점심에 닫는 가게만 둔다. week 의 lunch 가 켜진 요일에만 뺀다. */
  lunch?: { from: Minute; to: Minute }
  /** 'MM-DD' 는 해마다, 'YYYY-MM-DD' 는 그날만 쉰다. */
  closures: { day: string; name: string }[]
}
export type TimeRule = {
  /** 시각을 몇 분마다 보여 줄지 */
  step: number
  /** 시작하기 전에 비워 두고 준비하는 시간 */
  before: number
  /** 끝난 뒤에 비워 두고 정리하는 시간. 이어지는 두 예약 사이는 before + after 만큼 빈다. */
  after: number
  /** 지금부터 적어도 몇 분 뒤부터 받을지 */
  lead: number
  /** 몇 달 뒤까지 받을지 */
  months: number
}
/** 자원 하나의 하루. windows 는 여는 시간, busy 는 준비와 정리까지 넣어 이미 찬 시간. 누가 예약했는지는 담지 않는다. */
export type DaySheet = { day: Day; windows: Span[]; busy: Span[] }
/** open 은 고를 시각이 있음, full 은 열지만 다 참(마감), closed 는 여는 자원이 없음(쉼). */
export type DayState = 'open' | 'full' | 'closed'

const cross = (all: Span[], [from, to]: Span): Span[] =>
  all.flatMap(([a, b]) => (Math.max(a, from) < Math.min(b, to) ? [[Math.max(a, from), Math.min(b, to)] as Span] : []))
const without = (all: Span[], [from, to]: Span): Span[] => [...cross(all, [0, from]), ...cross(all, [to, 1440])].sort(([a], [b]) => a - b)
const overlaps = ([a, b]: Span, [c, d]: Span) => a < d && c < b

/** 그날 쉬는 까닭. 쉬지 않으면 null */
export const closureOn = ({ closures }: Pick<OpeningHours, 'closures'>, day: Day): string | null =>
  closures.find((closure) => closure.day === day || closure.day === day.slice(5))?.name ?? null

/** 가게가 여는 시간. 점심시간이 있으면 둘로 나뉜다. */
export function openSpans(hours: OpeningHours, day: Day): Span[] {
  const { open, opensAt, closesAt, lunch } = hours.week[weekday(day)]
  if (!open || closureOn(hours, day) !== null) return []
  const whole: Span[] = [[opensAt, closesAt]]
  return lunch && hours.lunch ? without(whole, [hours.lunch.from, hours.lunch.to]) : whole
}

/** 자원 하나가 그날 여는 시간 */
export function workSpans(hours: OpeningHours, rates: Rate[], day: Day): Span[] {
  const open = openSpans(hours, day)
  return ratesOn(rates, day)
    .filter((rate) => rate.open)
    .flatMap((rate) => cross(open, [rate.opensAt, rate.closesAt]))
    .sort(([a], [b]) => a - b)
}

/** 10분 칸을 이어진 시간으로 묶는다. [600, 610, 620, 700] → [[600, 630], [700, 710]] */
export function joinSlots(slots: Minute[], size = 10): Span[] {
  const spans: Span[] = []
  for (const slot of [...slots].sort((a, b) => a - b)) {
    const last = spans.at(-1)
    if (last && last[1] >= slot) last[1] = Math.max(last[1], slot + size)
    else spans.push([slot, slot + size])
  }
  return spans
}

/**
 * 예약 하나가 차지하는 시간. 앞의 준비와 뒤의 정리를 넣는다.
 * 하루를 넘는 만큼은 자른다. 자정에 마치는 예약의 정리 시간은 다음 날의 칸을 잡지 않는다.
 */
export const occupiedSpan = (start: Minute, minutes: number, { before, after }: Pick<TimeRule, 'before' | 'after'>): Span => [
  Math.max(0, start - before),
  Math.min(1440, start + minutes + after),
]

/**
 * 그날 고를 수 있는 시작 시각. minutes 는 쓰는 시간이다.
 * 쓰는 시간은 여는 시간 안에 다 들어가야 한다. 준비와 정리는 문 열기 전이나 닫은 뒤로 넘어가도 된다.
 * also 는 간격에 맞지 않아도 받는 시각이다. 해 지는 시각에 맞춘 시작이 여기에 든다.
 */
export function startsOn(sheet: DaySheet, minutes: number, rule: TimeRule, now: Now, also: Minute[] = []): Minute[] {
  if (sheet.day < now.day) return []
  const earliest = sheet.day === now.day ? now.minute + rule.lead : 0
  return sheet.windows.flatMap(([from, to]) => {
    const wanted = new Set(also.filter((start) => from <= start))
    for (let start = from; start < to; start += rule.step) wanted.add(start)
    return [...wanted]
      .filter((start) => start + minutes <= to && start >= earliest && !sheet.busy.some((span) => overlaps(span, occupiedSpan(start, minutes, rule))))
      .sort((a, b) => a - b)
  })
}

/** 이 시각에 시작하면 몇 분까지 쓸 수 있는지. 다음 예약이나 닫는 시각에서 멈춘다. 시작할 수 없으면 0. */
export function longestFrom(sheet: DaySheet, start: Minute, rule: TimeRule): number {
  const window = sheet.windows.find(([from, to]) => from <= start && start < to)
  if (!window || sheet.busy.some(([from, to]) => from < start && start - rule.before < to)) return 0
  const next = Math.min(...sheet.busy.filter(([from]) => from >= start).map(([from]) => from - rule.after), window[1])
  return Math.max(0, next - start)
}

/** 이 시각에 시작할 수 없으면 까닭을, 있으면 null 을 준다. 서버가 저장하기 전에 본다. */
export function startProblem(sheet: DaySheet | undefined, start: Minute, minutes: number, rule: TimeRule, now: Now, also: Minute[] = []): string | null {
  if (!sheet) return '아직 예약을 받지 않는 날짜입니다.'
  if (sheet.day < now.day || (sheet.day === now.day && start < now.minute + rule.lead)) return '이미 지났거나 현재와 너무 가까운 시간입니다. 더 늦은 시간을 선택해 주세요.'
  if (!sheet.windows.length) return '쉬는 날입니다. 다른 날짜를 선택해 주세요.'
  if (start + minutes > MIDNIGHT) return '자정을 넘기는 예약은 받지 않습니다. 더 이른 시각을 골라 주세요.'
  const window = sheet.windows.find(([from, to]) => from <= start && start < to)
  if (!window || start + minutes > window[1]) return '여는 시간에 맞지 않는 예약입니다. 운영 시간 안에서 선택해 주세요.'
  if ((start - window[0]) % rule.step && !also.includes(start)) return '시각을 다시 골라 주세요.'
  return startsOn(sheet, minutes, rule, now, also).includes(start) ? null : '방금 찬 시간대입니다. 다른 시간을 선택해 주세요.'
}

/**
 * 여러 자원의 같은 날을 한 말로 줄인다. 첫 화면과 예약 달력이 반드시 이 함수를 함께 쓴다.
 * minutes 에는 자원마다 가장 짧게 빌릴 수 있는 시간을 넣는다. 그것조차 받을 수 없어야 마감이다.
 */
export function dayState(options: { sheet: DaySheet; minutes: number; also?: Minute[] }[], rule: TimeRule, now: Now): DayState {
  if (!options.some(({ sheet }) => sheet.windows.length)) return 'closed'
  return options.some(({ sheet, minutes, also }) => startsOn(sheet, minutes, rule, now, also).length) ? 'open' : 'full'
}

/** 예약을 받는 마지막 날의 다음 날. 오늘이 24일이고 두 달이면 두 달 뒤 25일. */
export function bookableUntil(today: Day, months: number): Day {
  const days = monthDays(addMonths(monthOf(today), months))
  return addDays(days[Math.min(Number(today.slice(8)), days.length) - 1], 1)
}
