'use client'

import { useState } from 'react'
import Link from 'next/link'
import { MinusIcon, PlusIcon } from '@comwit/ui/icons'
import { clock, dayLabel, lengthLabel, type Day, type Span } from '@/lib/booking'
import { eveningLength, quote, won, type Space } from '@/lib/rooftop'
import { Button } from '@/lib/components/ui/button'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { QuoteLines, sectionTitle } from '@/services/app/_components'

const round = cn('grid size-14 shrink-0 place-items-center rounded-full border border-white/40 transition-colors hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent md:size-16', focusRing)
const pick = cn('h-11 rounded-pill border px-5 text-label transition-colors', focusRing)

/**
 * 몇 분이 오는지로 셈하는 요금. 예약과 서버가 쓰는 `quote` 를 그대로 쓴다.
 * 이용 시간은 해 질 녘으로 권하는 길이로 둔다. 다른 길이는 예약에서 바꾼다.
 */
export function PeopleQuote({ space, heading: Heading, day, evening }: { space: Space; heading: 'h1' | 'h2'; day?: Day | null; evening?: Span | null }) {
  const [people, setPeople] = useState(space.basePeople)
  const [weekend, setWeekend] = useState(false)
  const minutes = eveningLength(space)
  // 2023-01-02 는 월요일, 2023-01-07 은 토요일이다.
  const price = quote(space, [], { day: day ?? (weekend ? '2023-01-07' : '2023-01-02'), minutes, people, gear: {} })
  const href = `/reserve?space=${space.slug}&people=${people}&len=${minutes}${day && evening ? `&day=${day}&at=${clock(evening[0])}` : ''}`
  return (
    <div className="grid gap-8 md:grid-cols-2 md:gap-12 lg:gap-20">
      <div>
        <Heading className={sectionTitle}>인원별 대관료</Heading>
        <div role="group" aria-label="인원" className="mt-6 flex items-center justify-between gap-4 md:mt-12 md:justify-start md:gap-6 lg:gap-10">
          <Button type="button" variant="plain" size="none" className={round} disabled={people <= 1} onClick={() => setPeople(people - 1)} aria-label="인원 줄이기"><MinusIcon className="size-5" /></Button>
          <p aria-live="polite" className="numeral min-w-[1.25em] text-center text-[7rem] leading-none font-[100] lg:text-[13rem]">{people}<span className="sr-only">명</span></p>
          <Button type="button" variant="plain" size="none" className={round} disabled={people >= space.maxPeople} onClick={() => setPeople(people + 1)} aria-label="인원 늘리기"><PlusIcon className="size-5" /></Button>
        </div>
        <p className="mt-5 text-body text-pretty text-white/75">기본 {space.basePeople}명 · 최대 {space.maxPeople}명<br />{space.extraPrice ? `추가 인원 1명당 ${won(space.extraPrice)} · 대관 시간과 관계없이 1회 부과` : '인원 추가 요금은 없습니다.'}</p>
      </div>
      <div className="self-end">
        {day ? (
          <p className="mb-7 text-body">{dayLabel(day)} · {evening ? `${clock(evening[0])} – ${clock(evening[1])}` : '요금 참고'} · {lengthLabel(minutes)}</p>
        ) : <div role="radiogroup" aria-label="요일" className="mb-5 flex gap-2">
          {[false, true].map((end) => (
            <Button key={String(end)} type="button" variant="plain" size="none" role="radio" aria-checked={weekend === end} onClick={() => setWeekend(end)} className={cn(pick, weekend === end ? 'border-white bg-white text-night' : 'border-white/40 hover:bg-white/10')}>{end ? '토 · 일' : '평일'} {lengthLabel(minutes)}</Button>
          ))}
        </div>}
        <QuoteLines {...price} />
        <Link href={href} className={cn('mt-7 flex h-13 items-center justify-center rounded-pill bg-white px-7 text-body font-medium text-night transition-colors hover:bg-white/85', focusRing)}>{evening ? '선택한 시간으로 예약 진행' : '이 인원으로 날짜 고르기'}</Link>
      </div>
    </div>
  )
}
