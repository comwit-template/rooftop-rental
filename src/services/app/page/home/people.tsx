'use client'

import type { Space } from '@/lib/rooftop'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { PeopleQuote } from '../price/people-quote'

/** 인원을 늘리면 총액이 바로 바뀐다. 요금 화면과 같은 셈이다. */
export function People({ space }: { space: Space }) {
  return (
    <section className="mt-24 bg-night text-white md:mt-44">
      <div className={cn(container, 'py-16 md:py-28')}><PeopleQuote space={space} heading="h2" /></div>
    </section>
  )
}
