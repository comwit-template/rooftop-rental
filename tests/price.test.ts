import { describe, expect, it } from 'vitest'
import { gearParam, orderProblem, quote, readGear, type Space, type RentOrder } from '@/lib/rooftop'
import { rooftopFixture } from './rooftop-fixture'

const { gear, booking } = rooftopFixture.rooftop
const [big, small] = rooftopFixture.spaces.map((space) => ({ ...space, id: space.slug }) as Space)
const [weekday, saturday, sunday] = ['2026-12-28', '2026-12-26', '2026-12-27']
const order = (change: Partial<RentOrder> = {}): RentOrder => ({ day: weekday, minutes: 120, people: 4, gear: {}, ...change })
const amounts = (space: Space, change?: Partial<RentOrder>) => {
  const { lines, total } = quote(space, gear, order(change))
  return [...lines.map(({ amount }) => amount), total]
}

describe('총액', () => {
  it('한 시간 요금에 시간을 곱한다', () => {
    expect(amounts(big)).toEqual([120000, 120000])
    expect(amounts(big, { minutes: 300 })).toEqual([300000, 300000])
    // 한 시간이 안 되는 만큼은 나눈다.
    expect(amounts(big, { minutes: 150 })).toEqual([150000, 150000])
    expect(amounts({ ...big, price: 10000 }, { minutes: 130 })).toEqual([21667, 21667])
  })
  it('토요일과 일요일에는 주말 요금을, 날을 고르기 전에는 평일 요금을 쓴다', () => {
    for (const day of [saturday, sunday]) expect(amounts(big, { day })).toEqual([160000, 160000])
    expect(amounts(big, { day: null })).toEqual([120000, 120000])
  })
  it('기준을 넘은 사람만 한 번 더 받는다. 오래 써도 늘지 않는다', () => {
    expect(amounts(big, { people: 4 })).toHaveLength(2)
    expect(amounts(big, { people: 1 })).toEqual([120000, 120000])
    expect(amounts(big, { people: 7, minutes: 180 })).toEqual([180000, 15000, 195000])
    expect(amounts(big, { people: 7, minutes: 300 })).toEqual([300000, 15000, 315000])
    // 추가 요금이 없는 공간은 줄을 만들지 않는다.
    expect(amounts(small, { people: 4 })).toEqual([60000, 60000])
  })
  it('물건은 한 번 받는 것과 시간마다 받는 것을 나누어 센다', () => {
    expect(amounts(big, { gear: { 조명: 2 } })).toEqual([120000, 40000, 160000])
    expect(amounts(big, { minutes: 180, gear: { 조명: 1, 패널: 2 } })).toEqual([180000, 20000, 30000, 230000])
    expect(amounts(big, { gear: { 조명: 0, 없는것: 3 } })).toEqual([120000, 120000])
  })
  it('내역에 세는 방법을 적고, 줄을 더하면 총액이다', () => {
    const { lines, total } = quote(big, gear, order({ day: saturday, minutes: 180, people: 6, gear: { 조명: 2, 패널: 1 } }))
    expect(lines).toEqual([
      { label: '큰옥상', detail: '80,000원 × 3시간', amount: 240000 },
      { label: '인원 추가 2명', detail: '5,000원 × 2명', amount: 10000 },
      { label: '조명 2개', detail: '20,000원 × 2개', amount: 40000 },
      { label: '패널', detail: '5,000원 × 3시간', amount: 15000 },
    ])
    expect(total).toBe(305000)
  })
})

it('최소보다 짧거나, 단위에 맞지 않거나, 인원과 물건이 넘치면 까닭을 말한다', () => {
  const problem = (space: Space, change?: Partial<RentOrder>) => orderProblem(space, gear, booking.unit, order(change))
  expect(problem(big)).toBeNull()
  expect(problem(big, { minutes: 60 })).toContain('2시간부터')
  expect(problem(small, { minutes: 60 })).toBeNull()
  expect(problem(big, { minutes: 150 })).toContain('이용 시간을 다시')
  expect(problem(big, { minutes: 540 })).toContain('8시간까지')
  expect(problem(big, { people: 11 })).toContain('10명까지')
  expect(problem(big, { gear: { 조명: 3 } })).toContain('2개까지')
  expect(problem(big, { gear: { 없는것: 1 } })).toContain('빌려주지 않는 물건')
})

it('주소에 실은 물건을 그대로 읽고, 없는 물건과 넘치는 개수는 버린다', () => {
  expect(readGear(gear, gearParam({ 조명: 2, 패널: 0 }))).toEqual({ 조명: 2 })
  expect(readGear(gear, '조명.9_없는것.1_패널.x_패널')).toEqual({ 조명: 2 })
  expect(readGear(gear, null)).toEqual({})
})
