'use client'

import { clock, dayLabel, MIDNIGHT, workSpans, type Day } from '@/lib/booking'
import { darkAt, eveningSpan, sunsetAt, weekRates, type Rooftop, type Space } from '@/lib/rooftop'
import { cn } from '@/lib/utils'
import { container, Photo, sectionTitle } from '@/services/app/_components'

/** 빌린 시간이 흘러가는 차례. 해가 내려가듯 사진도 한 단씩 내려간다. */
export function Evening({ rooftop, space, day }: { rooftop: Rooftop; space: Space; day: Day | null }) {
  const { before, sunset, dark } = rooftop.evening
  const down = day ? sunsetAt(day, rooftop.location) : null
  const open = day ? workSpans(rooftop.hours, weekRates(space), day) : []
  // 쉬는 날에도 시각을 보여 주려고 그날은 하루 종일 여는 것으로 본다.
  const start = day ? eveningSpan(rooftop, space, { day, windows: open.length ? open : [[0, MIDNIGHT]], busy: [] })?.[0] ?? null : null
  const steps = [
    { ...before, at: start },
    { ...sunset, at: down },
    { ...dark, at: day ? darkAt(day, rooftop.location) : null },
  ]
  return (
    <section className={cn(container, 'pt-24 md:pt-44')}>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <h2 className={sectionTitle}>일몰 전후 대관 일정</h2>
        <p className="text-label text-muted-foreground">{day ? `${dayLabel(day)} 기준 · 예약 가능 여부는 달력에서 확인` : null}</p>
      </div>
      <ol className="mt-8 grid gap-12 md:mt-14 md:grid-cols-3 md:gap-8 lg:gap-12">
        {steps.map(({ title, text, image, at }, index) => (
          <li key={title} className={cn(['', 'max-md:pl-10 md:pt-24', 'max-md:pl-20 md:pt-48'][index])}>
            <Photo image={image} alt={title} sizes="(min-width: 768px) 33vw, 90vw" className="aspect-[4/5] w-full" />
            <p className="numeral mt-5 min-h-[1em] text-[2.75rem] leading-none md:text-[4rem]">{at === null ? '' : clock(at)}</p>
            <p className="mt-3 text-title-md font-medium">{title}</p>
            <p className="mt-1 text-body text-pretty text-soft-foreground">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
