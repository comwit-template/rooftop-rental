import { afterEach, describe, expect, it, vi } from 'vitest'
import { clock, daysFrom, MIDNIGHT, minuteOf, startProblem, startsOn, type DaySheet, type TimeRule } from '@/lib/booking'
import { brightSky, darkAt, eveningSpan, skyOn, sunsetAt, type Place, type Sky } from '@/lib/rooftop'
import { rooftopFixture } from './rooftop-fixture'

const seoul: Place = { latitude: 37.5665, longitude: 126.978 }
const jeju: Place = { latitude: 33.4996, longitude: 126.5312 }
const busan: Place = { latitude: 35.1796, longitude: 129.0756 }
/** 2026-12-24 에 api.sunrise-sunset.org 에서 받아 적은 한국 시각. 초까지 있어 1분 안으로 맞는지 본다. */
const KNOWN: [string, Place, string, string][] = [
  ['2026-12-24', seoul, '17:18:36', '17:47:48'],
  ['2026-12-10', seoul, '17:13:47', '17:42:48'],
  ['2027-01-15', seoul, '17:36:46', '18:05:15'],
  ['2026-03-20', seoul, '18:43:23', '19:09:23'],
  ['2026-06-21', seoul, '19:56:41', '20:27:50'],
  ['2026-09-23', seoul, '18:28:41', '18:54:42'],
  ['2026-06-21', jeju, '19:46:56', '20:15:51'],
  ['2026-12-24', busan, '17:16:45', '17:44:52'],
]
const exact = (time: string) => minuteOf(time) + Number(time.slice(6)) / 60

describe('해 지는 시각', () => {
  afterEach(() => vi.unstubAllEnvs())
  it('알려진 한국 시각과 1분 안으로 같다', () => {
    for (const [day, place, sunset, dark] of KNOWN) {
      expect(Math.abs(sunsetAt(day, place) - exact(sunset)), `${day} ${clock(sunsetAt(day, place))}`).toBeLessThanOrEqual(1)
      expect(Math.abs(darkAt(day, place) - exact(dark)), `${day} ${clock(darkAt(day, place))}`).toBeLessThanOrEqual(1)
    }
  })
  it('어느 시간대에서 열어도 한국 시각이다', () => {
    for (const zone of ['Asia/Seoul', 'America/New_York', 'Pacific/Auckland', 'UTC']) {
      vi.stubEnv('TZ', zone)
      expect(clock(sunsetAt('2026-12-24', seoul)), zone).toBe('17:19')
      expect(clock(sunsetAt('2026-06-21', seoul)), zone).toBe('19:57')
    }
  })
  it('동쪽이 서쪽보다 먼저 지고, 하루 사이에는 2분 넘게 바뀌지 않는다', () => {
    expect(sunsetAt('2026-12-24', { latitude: 37.5, longitude: 129 })).toBeLessThan(sunsetAt('2026-12-24', { latitude: 37.5, longitude: 126 }))
    const year = daysFrom('2027-01-01', '2028-03-02').map((day) => sunsetAt(day, seoul))
    year.slice(1).forEach((minute, index) => expect(Math.abs(minute - year[index])).toBeLessThanOrEqual(2))
    expect([Math.min(...year), Math.max(...year)].map(clock)).toEqual(['17:14', '19:57'])
  })
})

describe('해 지는 시각이 가운데 오는 시간', () => {
  const rooftop = { location: { ...rooftopFixture.rooftop.location, ...seoul } }
  const sheet = (day: string, from: string, to: number, busy: DaySheet['busy'] = []): DaySheet => ({ day, windows: [[minuteOf(from), to]], busy })
  const three = { minMinutes: 180, maxMinutes: 480 }
  const span = (...args: Parameters<typeof eveningSpan>) => eveningSpan(...args)?.map(clock).join('-')
  it('한 해 내내 가운데가 해 지는 시각에서 5분 넘게 벗어나지 않는다', () => {
    for (const day of daysFrom('2027-01-01', '2028-01-01')) {
      const [start, end] = eveningSpan(rooftop, three, sheet(day, '13:00', MIDNIGHT))!
      expect([start % 10, end - start]).toEqual([0, 180])
      expect(Math.abs((start + end) / 2 - sunsetAt(day, seoul)), day).toBeLessThanOrEqual(5)
    }
    expect(span(rooftop, three, sheet('2026-12-24', '13:00', MIDNIGHT))).toBe('15:50-18:50')
  })
  it('공간의 최소와 최대 시간을 지키고, 닫는 시각에 걸리면 안쪽으로 당긴다', () => {
    expect(span(rooftop, { minMinutes: 240, maxMinutes: 480 }, sheet('2026-12-24', '13:00', MIDNIGHT))).toBe('15:20-19:20')
    expect(span(rooftop, { minMinutes: 60, maxMinutes: 120 }, sheet('2026-12-24', '13:00', MIDNIGHT))).toBe('16:20-18:20')
    expect(span(rooftop, three, sheet('2026-12-24', '13:00', minuteOf('18:00')))).toBe('15:00-18:00')
    // 해가 지기 전에 닫거나 쉬는 날에는 권하지 않는다.
    expect(span(rooftop, three, sheet('2026-12-24', '09:00', minuteOf('17:00')))).toBeUndefined()
    expect(eveningSpan(rooftop, three, { day: '2026-12-24', windows: [], busy: [] })).toBeNull()
  })
  it('시작 간격과 상관없이 고를 수 있고, 앞뒤 예약과 겹치면 고를 수 없다', () => {
    const rule: TimeRule = { step: 60, before: 30, after: 30, lead: 0, months: 1 }
    const now = { day: '2026-12-20', minute: 0 }
    const open = sheet('2026-12-24', '13:00', MIDNIGHT)
    const also = [minuteOf('15:50')]
    expect(startsOn(open, 180, rule, now, also).map(clock)).toEqual(['13:00', '14:00', '15:00', '15:50', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'])
    expect(startProblem(open, also[0], 180, rule, now, also)).toBeNull()
    expect(startProblem(open, also[0], 180, rule, now)).toContain('다시 골라')
    const taken = { ...open, busy: [[minuteOf('13:00'), minuteOf('15:30')]] as DaySheet['busy'] }
    expect(startProblem(taken, also[0], 180, rule, now, also)).toContain('방금 찬')
  })
  it('자정을 넘기는 시간은 고를 수도, 신청할 수도 없다', () => {
    const rule: TimeRule = { step: 60, before: 0, after: 60, lead: 0, months: 1 }
    const now = { day: '2026-12-20', minute: 0 }
    const open = sheet('2026-12-24', '13:00', MIDNIGHT)
    expect(startsOn(open, 180, rule, now).at(-1)).toBe(minuteOf('21:00'))
    expect(startProblem(open, minuteOf('21:00'), 180, rule, now)).toBeNull()
    expect(startProblem(open, minuteOf('22:00'), 180, rule, now)).toContain('자정을 넘기는')
  })
})

describe('그날의 하늘', () => {
  const image = { url: '/a.webp', width: 16, height: 9 }
  const sky = (id: string, months: number[]): Sky => ({ id, name: id, months, image, mobileImage: image })
  it('그 달의 사진을 날마다 차례로 바꾸고, 정한 사진이 없으면 모두에서 고른다', () => {
    const skies = [sky('a', [12]), sky('b', [12, 1]), sky('c', [6])]
    const december = daysFrom('2026-12-01', '2026-12-05').map((day) => skyOn(skies, day).id)
    expect(new Set(december)).toEqual(new Set(['a', 'b']))
    december.slice(1).forEach((id, index) => expect(id).not.toBe(december[index]))
    expect(skyOn(skies, '2026-06-10').id).toBe('c')
    expect(['a', 'b', 'c']).toContain(skyOn(skies, '2026-03-10').id)
    expect(skyOn(skies, '2020-12-10')).toBeDefined()
  })
  it('밝은 하늘에서는 글자를 남색으로 쓴다', () => {
    const toned = (tone?: string) => brightSky({ image: { ...image, tone } })
    expect([toned('#f3d9c6'), toned('#4a4a7c'), toned()]).toEqual([true, false, false])
  })
})
