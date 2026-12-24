import { addDays, closureOn, daysBetween, weekday, type Day, type Minute, type OpeningHours, type Span, type TimeRule } from '@/lib/booking'

/**
 * 견본 예약 현황. 정해 둔 날짜가 아니라 날짜로 계산한 무늬라서 언제 열어도 빈 시각과 찬 시각이 섞여 있고,
 * 같은 날은 내일 다시 봐도 같은 모습이다. 한 주에 하루는 모두 찬 날(마감)이 있다.
 */
const MONDAY = '2024-01-01'
/** 다 차는 요일. 다섯 주마다 되풀이한다. 1 은 월요일. */
const FULL = [6, 4, 7, 5, 3]
/** 다 찬 날에 잇는 길이 */
const FULL_LENGTH = 180
/** 견본 예약의 가장 짧은 길이. 이보다 짧은 틈은 만들지 않는다. */
const SHORTEST = 180

/** 다 차지 않은 날의 모습. 닷새마다 되풀이해 요일과 어긋난다. 해 질 녘이 먼저 찬다. */
const DAYS = ['evening', 'free', 'early', 'evening', 'free'] as const

/** 그 주에 다 차는 날. 쉬는 날과 겹치면 하루 앞당긴다. */
export function fullDay(hours: OpeningHours, day: Day): Day {
  const monday = addDays(day, -((weekday(day) + 6) % 7))
  let full = addDays(monday, FULL[(((daysBetween(MONDAY, monday) / 7) % 5) + 5) % 5] - 1)
  while (full > monday && (closureOn(hours, full) !== null || !hours.week[weekday(full)].open)) full = addDays(full, -1)
  return full
}

export type SampleRent = { start: Minute; minutes: number }

/**
 * 공간 하나의 하루에 잡힌 견본 예약. 이어지는 예약 사이는 준비와 정리 시간만큼 비운다.
 * evening 은 그날 해 지는 시각에 맞춘 시간이다.
 */
export function sampleRents(hours: OpeningHours, rule: TimeRule, spaceIndex: number, day: Day, windows: Span[], evening: Span | null): SampleRent[] {
  const number = daysBetween(MONDAY, day)
  if (day !== fullDay(hours, day)) {
    const kind = DAYS[(((number + spaceIndex) % DAYS.length) + DAYS.length) % DAYS.length]
    if (kind === 'evening' && evening) return [{ start: evening[0], minutes: evening[1] - evening[0] }]
    const [first] = windows
    return kind === 'early' && first && first[1] - first[0] >= SHORTEST * 2 ? [{ start: first[0], minutes: 120 }] : []
  }
  const gap = Math.ceil((rule.before + rule.after) / rule.step) * rule.step
  return windows.flatMap(([from, to]) => {
    const rents: SampleRent[] = []
    for (let start = from; to - start >= SHORTEST; ) {
      // 뒤에 남는 시간이 한 건도 못 받을 만큼 짧으면 끝까지 쓴 것으로 친다.
      const minutes = to - (start + FULL_LENGTH + gap) < SHORTEST ? to - start : FULL_LENGTH
      rents.push({ start, minutes })
      start += minutes + gap
    }
    return rents
  })
}
