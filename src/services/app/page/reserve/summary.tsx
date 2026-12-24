'use client'

import { clock, dayLabel } from '@/lib/booking'
import { QuoteLines } from '@/services/app/_components'
import { NextButton, type BarProps } from './next-bar'

/** 넓은 화면의 옆칸. 고를 때마다 총액이 바뀐다. */
export function Summary(props: BarProps) {
  const { space, day, sunset, start, minutes, people, price } = props.draft
  return (
    <aside aria-label="고른 예약" className="hidden self-start lg:sticky lg:top-28 lg:block">
      <p className="font-serif text-title-lg font-normal">{space.name}</p>
      <p className="mt-1 text-body text-soft-foreground">{day ? dayLabel(day) : '날짜를 아직 고르지 않았어요'}</p>
      <p className="numeral mt-5 text-[2.25rem] leading-none">{start === null ? '––:––' : `${clock(start)} – ${clock(start + minutes)}`}</p>
      <p className="mt-3 mb-5 text-label text-muted-foreground">{[sunset !== null && `해 지는 시각 ${clock(sunset)}`, `${people}명`].filter(Boolean).join(', ')}</p>
      <QuoteLines {...price} />
      <div className="mt-6"><NextButton {...props} /></div>
    </aside>
  )
}
