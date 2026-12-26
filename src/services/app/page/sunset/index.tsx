'use client'

import { useState } from 'react'
import Link from 'next/link'
import { addDays, clock, dayLabel, type Day } from '@/lib/booking'
import { darkAt, freeEvening, rentDays, skyOn, sunsetAt, type RentCalendar, type RentDay, type Rooftop, type Space } from '@/lib/rooftop'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { container, pageTitle, sectionTitle, useRents, YearCurve } from '@/services/app/_components'
import { useRooftop } from '@/services/app/state/rooftop'

/** 한 해의 해 지는 시각. 곡선 위의 해를 옮기면 그날의 시각과 하늘, 비어 있는지가 바뀐다. */
export default function SunsetPage() {
  const rooftop = useRooftop((state) => ({ view: state.view.suspend() }))
  const { calendar } = useRents()
  const [picked, setPicked] = useState<Day | null>(null)
  if (!rooftop.view.data?.spaces.length) return null
  const { rooftop: info, spaces } = rooftop.view.data
  const today = calendar?.now.day ?? null
  const days = calendar ? rentDays(info, spaces, calendar) : []
  return (
    <div className="pb-24 md:pb-40">
      <div className={cn(container, 'pt-8 md:pt-14')}>
        <h1 className={pageTitle}>날짜별 일몰 시각</h1>
        <p className="mt-2 max-w-xl text-body text-pretty text-soft-foreground">옥상의 위치를 기준으로 계산한 일몰 시각과 그날의 추천 대관 시간입니다.</p>
      </div>
      {today && calendar ? (
        <Year rooftop={info} space={spaces[0]} days={days} calendar={calendar} today={today} day={picked ?? days.find(({ evening }) => evening)?.day ?? today} onChange={setPicked} />
      ) : <div className="h-[46rem]" />}
    </div>
  )
}

function Year({ rooftop, space, days, calendar, today, day, onChange }: { rooftop: Rooftop; space: Space; days: RentDay[]; calendar: RentCalendar; today: Day; day: Day; onChange(day: Day): void }) {
  const sunset = sunsetAt(day, rooftop.location)
  const sky = skyOn(rooftop.skies, day)
  const item = days.find((one) => one.day === day)
  const free = freeEvening(rooftop, space, calendar, day)
  const last = days.at(-1)!.day
  const text = day < today ? '지난 날짜입니다.' : !item ? `예약은 ${dayLabel(last)}까지 받습니다.` : item.state === 'closed' ? '휴무일입니다.' : free ? `추천 대관 시간은 ${clock(free[0])}부터 ${clock(free[1])}까지입니다.` : item.state === 'open' ? '일몰 시간대는 마감됐습니다. 다른 시간대는 예약할 수 있습니다.' : '이날 대관은 마감됐습니다.'
  const year = today.slice(0, 4)
  return (
    <>
      <div className={cn(container, 'mt-8 grid items-end gap-x-10 gap-y-4 md:mt-12 md:grid-cols-[auto_1fr_auto]')}>
        <div>
          <p className="text-title-md">{dayLabel(day)}</p>
          <p aria-live="polite" className="numeral mt-1 text-[6rem] leading-[0.95] font-[100] md:text-[11rem]">{clock(sunset)}</p>
        </div>
        <p className="max-w-sm text-body text-pretty text-soft-foreground md:pb-4">{clock(darkAt(day, rooftop.location))}경 어두워집니다. {text}</p>
        {item?.state === 'open' ? (
          <Button asChild className="h-13 px-8 text-body font-medium md:mb-4"><Link href={`/reserve?day=${day}${free ? `&at=${clock(free[0])}&len=${free[1] - free[0]}` : ''}`}>{free ? '추천 시간 선택' : '다른 시간 보기'}</Link></Button>
        ) : null}
      </div>
      {/* 해가 화면 끝에 걸리지 않게 오늘보다 한 달 앞에서 시작한다. */}
      <YearCurve place={rooftop.location} from={addDays(today, -30)} day={day} onChange={onChange} />
      <figure className={cn(container, 'grid items-end gap-6 pt-14 md:grid-cols-12 md:pt-24')}>
        <img key={sky.id} src={sky.image.url} width={sky.image.width} height={sky.image.height} alt={sky.name} className="rise aspect-[16/9] w-full object-cover max-md:-mx-5 max-md:w-[calc(100%+2.5rem)] max-md:max-w-none md:col-span-9" />
        <figcaption className="text-body md:col-span-3"><span className="block font-medium">{sky.name}</span><span className="text-soft-foreground">{rooftop.skyNote}</span></figcaption>
      </figure>
      <section className={cn(container, 'pt-20 md:pt-36')}>
        <h2 className={sectionTitle}>월별 일몰 시각</h2>
        <ol className="mt-7 grid grid-cols-3 gap-x-5 gap-y-9 border-t border-foreground pt-7 md:mt-10 md:grid-cols-6 md:gap-y-14 md:pt-10">
          {Array.from({ length: 12 }, (_, index) => {
            const middle = `${year}-${String(index + 1).padStart(2, '0')}-15`
            return (
              <li key={middle}>
                <p className="text-label text-muted-foreground">{index + 1}월 15일</p>
                <p className="numeral mt-1 text-[2.25rem] leading-none md:text-[3.25rem]">{clock(sunsetAt(middle, rooftop.location))}</p>
              </li>
            )
          })}
        </ol>
      </section>
    </>
  )
}

