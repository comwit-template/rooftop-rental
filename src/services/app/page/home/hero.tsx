'use client'

import Link from 'next/link'
import { ChevronLeftIcon, ChevronRightIcon } from '@comwit/ui/icons'
import { addDays, clock, lengthLabel, WEEKDAYS, weekday, type Day, type Span } from '@/lib/booking'
import { brightSky, darkAt, quote, skyOn, sunsetAt, won, type RentDay, type Rooftop, type Space } from '@/lib/rooftop'
import { Button } from '@/lib/components/ui/button'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, SkyStage } from '@/services/app/_components'

const arrow = cn('grid size-11 place-items-center rounded-full transition-opacity hover:opacity-70 disabled:opacity-30', focusRing)

/**
 * 하늘 한가운데에 그날 해 지는 시각만 크게 띄운다. 날짜를 바꾸면 시각과 하늘 사진이 함께 바뀐다.
 * 이름은 사진 속 지평선 바로 위에 앉는다. 사진을 아래에 맞추므로 지평선의 높이는 상자의 크기로 계산한다(`.sky-box`).
 */
export function Hero({ rooftop, space, days, free, day, onChange }: { rooftop: Rooftop; space: Space; days: RentDay[] | null; free: Span | null; day: Day | null; onChange(day: Day): void }) {
  const sky = day ? skyOn(rooftop.skies, day) : rooftop.skies[0]
  const today = days?.find((item) => item.day === day)
  const minutes = free ? free[1] - free[0] : space.minMinutes
  const base = quote(space, [], { day, minutes, people: space.basePeople, gear: {} }).total
  const [, month, date] = (day ?? '').split('-').map(Number)
  const line = !today || !day ? null
    : today.state === 'closed' ? { text: '휴무일', more: '다른 날짜를 선택해 주세요.', href: '/reserve', label: '예약 달력 보기' }
    : free ? { text: `추천 ${clock(free[0])} – ${clock(free[1])}`, more: `${lengthLabel(minutes)} 기본 ${won(base)}`, href: '#people', label: '인원·요금 확인' }
    : today.state === 'open' ? { text: '일몰 대관 마감', more: '다른 시간은 예약 가능합니다.', href: `/reserve?day=${day}`, label: '다른 시간 보기' }
    : { text: '대관 마감', more: '다른 날짜를 선택해 주세요.', href: '/reserve', label: '예약 달력 보기' }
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
              <p className="text-body font-medium md:text-title-md">일몰</p>
              <p aria-live="polite" className="sky-time numeral font-[100]"><span className="sr-only">일몰 </span>{clock(sunsetAt(day, rooftop.location))}</p>
              <p className="sky-dark text-label font-medium md:text-body">{clock(darkAt(day, rooftop.location))}경 어두워집니다</p>
            </div>
          ) : null}
        </div>
        <h1 className="sky-name numeral absolute inset-x-0 text-center text-[1.75rem] leading-none font-[400] tracking-[-0.02em] text-[#1e2443] lowercase md:text-[2.5rem]">
          {rooftop.name}<span className="sr-only"> {rooftop.koreanName}</span>
        </h1>
        </div>
      </div>
      <div className={cn(container, 'grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-3 py-4 md:min-h-22 md:grid-cols-[1fr_auto_1fr] md:gap-x-5 md:py-3')}>
        <p className="font-serif text-body font-normal max-md:col-span-2 md:text-title-md">{rooftop.hero.title}<span className="block font-sans text-label text-muted-foreground">기준 {space.basePeople}명 · 최대 {space.maxPeople}명</span></p>
        <p className="min-h-11 leading-snug md:text-center">{line ? <><span className="block text-body font-medium tabular-nums md:text-title-md">{line.text}</span><span className="block text-label text-muted-foreground">{line.more}</span></> : null}</p>
        <Link href={line?.href ?? '/reserve'} className={cn('flex h-12 items-center justify-self-end rounded-pill bg-primary px-4 text-label whitespace-nowrap md:px-7 md:text-body font-medium text-primary-foreground transition-colors hover:bg-primary-strong', focusRing)}>{line?.label ?? '예약하기'}</Link>
      </div>
      <p className="sr-only">{rooftop.skyNote}</p>
    </section>
  )
}
