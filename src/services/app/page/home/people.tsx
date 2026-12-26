'use client'

import type { Day, Span } from '@/lib/booking'
import type { Space } from '@/lib/rooftop'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { PeopleQuote } from '../price/people-quote'

/** 인원을 늘리면 총액이 바로 바뀐다. 요금 화면과 같은 셈이다. */
export function People({ space, day, evening }: { space: Space; day: Day | null; evening: Span | null }) {
  return (
    <section id="people" className="scroll-mt-16 bg-night text-white">
      <div className={cn(container, 'py-10 md:py-28')}><PeopleQuote space={space} heading="h2" day={day} evening={evening} /></div>
    </section>
  )
}
