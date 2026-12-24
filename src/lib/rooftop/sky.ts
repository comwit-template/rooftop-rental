import { daysBetween, type Day, type DaySheet, type Span } from '@/lib/booking'
import { sunsetAt } from './sun'
import type { Rooftop, Sky, SpaceInput } from './types'

/** 해 질 녘으로 먼저 권하는 길이. 공간의 최소·최대 이용 시간을 벗어나면 그 안으로 맞춘다. */
const EVENING = 180
export const eveningLength = ({ minMinutes, maxMinutes }: Pick<SpaceInput, 'minMinutes' | 'maxMinutes'>): number =>
  Math.min(maxMinutes, Math.max(minMinutes, EVENING))

/**
 * 해 지는 시각이 가운데 오는 시간. DB 의 한 칸이 10분이라 시작을 10분에 맞춘다.
 * 시작 간격(`booking.step`)에 맞지 않아도 이 시각만은 받는다. 화면, 견본, 서버가 모두 이 함수로 정한다.
 * 문 닫는 시각을 넘기면 안쪽으로 당긴다. 그래도 해가 지는 때가 들어가지 않으면 권하지 않는다.
 */
export function eveningSpan({ location }: Pick<Rooftop, 'location'>, space: Pick<SpaceInput, 'minMinutes' | 'maxMinutes'>, { day, windows }: DaySheet): Span | null {
  const length = eveningLength(space)
  const sunset = sunsetAt(day, location)
  const window = windows.find(([from, to]) => from <= sunset && sunset <= to && to - from >= length)
  if (!window) return null
  const start = Math.min(window[1] - length, Math.max(window[0], Math.round((sunset - length / 2) / 10) * 10))
  return [start, start + length]
}

/**
 * 그날의 하늘 사진. 그 달에 쓰는 사진을 날마다 차례로 바꾼다. 같은 날은 언제 열어도 같은 사진이다.
 * 달을 정한 사진이 없으면 모든 사진에서 고른다.
 */
export function skyOn(skies: Sky[], day: Day): Sky {
  const month = Number(day.slice(5, 7))
  const mine = skies.filter(({ months }) => months.includes(month))
  const list = mine.length ? mine : skies
  return list[((daysBetween('2024-01-01', day) % list.length) + list.length) % list.length]
}

/** 숫자가 놓이는 하늘이 밝으면 글자를 남색으로, 어두우면 희게 쓴다. */
export function brightSky({ image }: Pick<Sky, 'image'>): boolean {
  if (!image.tone) return false
  const [red, green, blue] = [1, 3, 5].map((at) => Number.parseInt(image.tone!.slice(at, at + 2), 16))
  return (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255 > 0.6
}
