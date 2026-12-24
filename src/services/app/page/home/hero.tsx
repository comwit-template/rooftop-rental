'use client'

import Link from 'next/link'
import { ChevronLeftIcon, ChevronRightIcon } from '@comwit/ui/icons'
import { addDays, clock, WEEKDAYS, weekday, type Day } from '@/lib/booking'
import { brightSky, darkAt, freeEvening, skyOn, sunsetAt, type RentCalendar, type RentDay, type Rooftop, type Space } from '@/lib/rooftop'
import { Button } from '@/lib/components/ui/button'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, SkyStage } from '@/services/app/_components'

const arrow = cn('grid size-11 place-items-center rounded-full transition-opacity hover:opacity-70 disabled:opacity-30', focusRing)

/**
 * 하늘 한가운데에 그날 해 지는 시각만 크게 띄운다. 날짜를 바꾸면 시각과 하늘 사진이 함께 바뀐다.
 * 이름은 사진 속 지평선 바로 위에 앉는다. 사진을 아래에 맞추므로 지평선의 높이는 상자의 크기로 계산한다(`.sky-box`).
 */
export function Hero({ rooftop, space, days, calendar, day, onChange }: { rooftop: Rooftop; space: Space; days: RentDay[] | null; calendar: RentCalendar | null; day: Day | null; onChange(day: Day): void }) {
  const sky = day ? skyOn(rooftop.skies, day) : rooftop.skies[0]
  const today = days?.find((item) => item.day === day)
  const free = day && calendar ? freeEvening(rooftop, space, calendar, day) : null
  const [, month, date] = (day ?? '').split('-').map(Number)
  const line = !today || !day ? null
    : today.state === 'closed' ? { text: '쉬는 날이에요', more: '날짜를 넘겨 보세요.', href: '/reserve', label: '빈 날 보기' }
    : free ? { text: `${clock(free[0])} – ${clock(free[1])}`, more: '해 지는 시각이 가운데 와요.', href: `/reserve?day=${day}&at=${clock(free[0])}`, label: '이 시간 예약' }
    : today.state === 'open' ? { text: '해 질 녘은 찼어요', more: '이날 다른 시각은 비어 있어요.', href: `/reserve?day=${day}`, label: '빈 시각 보기' }
    : { text: '이날은 마감이에요', more: '날짜를 넘겨 보세요.', href: '/reserve', label: '빈 날 보기' }
  return (
    <section data-bright={brightSky(sky)} className="flex min-h-[calc(100svh-3.75rem)] flex-col md:min-h-svh">
      <div className={cn('relative min-h-[26rem] flex-1 md:min-h-[34rem]', brightSky(sky) ? 'text-foreground' : 'text-white')}>
        <SkyStage skies={rooftop.skies} day={day} alt={`옥상의 긴 식탁과 노을, ${sky.name}`} eager className="absolute inset-0" />
        <div className="sky-box absolute inset-0">
        <div className="sky-area absolute inset-x-0 top-0 flex flex-col items-center justify-center pt-14 text-center">
          {day && today ? (
            <div className="rise flex flex-col items-center">
              {/* 큰 숫자의 글자 상자가 위로 넘쳐 단추를 덮지 않게 날짜를 앞에 둔다. */}
              <div className="relative z-raised flex items-center gap-1">
                <Button type="button" variant="plain" size="none" className={arrow} disabled={day === days![0].day} onClick={() => onChange(addDays(day, -1))} aria-label="전날"><ChevronLeftIcon className="size-5" /></Button>
                <p className="min-w-40 text-body md:text-title-md">{month}월 {date}일 {WEEKDAYS[weekday(day)]}요일</p>
                <Button type="button" variant="plain" size="none" className={arrow} disabled={day === days!.at(-1)!.day} onClick={() => onChange(addDays(day, 1))} aria-label="다음 날"><ChevronRightIcon className="size-5" /></Button>
              </div>
              <p aria-live="polite" className="sky-time numeral font-[100]"><span className="sr-only">해 지는 시각 </span>{clock(sunsetAt(day, rooftop.location))}</p>
              <p className="sky-dark text-label font-medium md:text-body">{clock(darkAt(day, rooftop.location))}에 어두워져요</p>
            </div>
          ) : null}
        </div>
        <h1 className="sky-name numeral absolute inset-x-0 text-center text-[1.75rem] leading-none font-[400] tracking-[-0.02em] text-[#1e2443] lowercase md:text-[2.5rem]">
          {rooftop.name}<span className="sr-only"> {rooftop.koreanName}</span>
        </h1>
        </div>
      </div>
      <div className={cn(container, 'grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 py-4 md:min-h-22 md:grid-cols-[1fr_auto_1fr] md:py-3')}>
        <p className="font-serif text-body font-normal max-md:col-span-2 md:text-title-md">{rooftop.hero.title}</p>
        <p className="min-h-11 leading-snug md:text-center">{line ? <><span className="block text-title-md font-medium tabular-nums">{line.text}</span><span className="block text-label text-muted-foreground">{line.more}</span></> : null}</p>
        <Link href={line?.href ?? '/reserve'} className={cn('flex h-12 items-center justify-self-end rounded-pill bg-primary px-7 text-body font-medium text-primary-foreground transition-colors hover:bg-primary-strong', focusRing)}>{line?.label ?? '예약하기'}</Link>
      </div>
      <p className="sr-only">{rooftop.skyNote}</p>
    </section>
  )
}
