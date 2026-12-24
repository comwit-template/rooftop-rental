'use client'

import Link from 'next/link'
import { clock, dayLabel, WEEKDAYS, weekday } from '@/lib/booking'
import { DAY_NOTE, skyOn, type RentDay, type Rooftop } from '@/lib/rooftop'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, sectionTitle } from '@/services/app/_components'

const DAYS = 7

/** 오늘부터 이레의 하늘을 한 줄로 잇는다. 예약 달력과 같은 `rentDays` 의 상태를 적는다. */
export function Week({ rooftop, days }: { rooftop: Rooftop; days: RentDay[] | null }) {
  const week = days?.slice(0, DAYS) ?? Array.from({ length: DAYS }, () => null)
  return (
    <section className="pt-20 md:pt-36">
      <div className={cn(container, 'flex flex-wrap items-end justify-between gap-x-8 gap-y-2')}>
        <h2 className={sectionTitle}>이번 주의 해 지는 시각</h2>
        <p className="text-label text-muted-foreground">{rooftop.skyNote}</p>
      </div>
      <ul className="no-scrollbar mt-7 flex snap-x overflow-x-auto md:mt-12 md:grid md:grid-cols-7">
        {week.map((item, index) => {
          const cell = 'relative block h-[21rem] w-[44vw] max-w-52 overflow-hidden bg-rose text-white md:h-[32vw] md:max-h-[34rem] md:w-auto md:max-w-none'
          if (!item) return <li key={index} className="shrink-0"><span className={cell} /></li>
          const { day, state, sunset, evening } = item
          const open = state === 'open'
          const sky = skyOn(rooftop.skies, day)
          const body = (
            <>
              <img src={sky.mobileImage.url} width={sky.mobileImage.width} height={sky.mobileImage.height} alt="" loading="lazy" className={cn('absolute inset-x-0 top-0 h-[160%] w-full max-w-none object-cover object-top transition-transform duration-1000', open ? 'group-hover:scale-105' : 'opacity-45 grayscale-50')} />
              <span className="absolute inset-0 flex flex-col justify-between p-4 lg:p-5">
                <span className="text-label">{index ? `${Number(day.slice(8))}일 ${WEEKDAYS[weekday(day)]}` : '오늘'}</span>
                <span>
                  <span className={cn('numeral block text-[2.5rem] leading-none lg:text-[3.25rem]', !open && 'opacity-70')}>{clock(sunset)}</span>
                  <span className="mt-2.5 block text-label">{!open ? DAY_NOTE[state] : evening ? '해 질 녘 비어 있음' : '다른 시각 가능'}</span>
                </span>
              </span>
            </>
          )
          return (
            <li key={day} className="shrink-0 snap-start">
              {open ? <Link href={`/reserve?day=${day}`} aria-label={`${dayLabel(day)}, 해 지는 시각 ${clock(sunset)}, 예약하기`} className={cn(cell, 'group', focusRing, 'focus-visible:ring-inset')}>{body}</Link> : <span className={cell}>{body}</span>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
