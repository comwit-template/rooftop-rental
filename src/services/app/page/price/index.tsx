'use client'

import { lengthLabel } from '@/lib/booking'
import { PER, won } from '@/lib/rooftop'
import { cn } from '@/lib/utils'
import { container, HoursTable, Photo, sectionTitle } from '@/services/app/_components'
import { useRooftop } from '@/services/app/state/rooftop'
import { PeopleQuote } from './people-quote'

export default function PricePage() {
  const rooftop = useRooftop((state) => ({ view: state.view.suspend() }))
  if (!rooftop.view.data?.spaces.length) return null
  const { rooftop: info, spaces } = rooftop.view.data
  return (
    <div className="pb-24 md:pb-40">
      {spaces.map((space, index) => (
        <section key={space.id} aria-label={`${space.name} 요금`} className="bg-night text-white">
          <div className={cn(container, 'py-12 md:py-24')}>
            {spaces.length > 1 ? <p className="mb-6 text-title-md">{space.name}</p> : null}
            <PeopleQuote space={space} heading={index ? 'h2' : 'h1'} />
          </div>
        </section>
      ))}
      <section className={cn(container, 'pt-16 md:pt-32')}>
        <h2 className={sectionTitle}>한 시간 요금</h2>
        {info.priceNote ? <p className="mt-2 text-body text-pretty text-soft-foreground">{info.priceNote}</p> : null}
        <ul className="mt-7 border-t border-foreground md:mt-10">
          {spaces.map((space) => (
            <li key={space.id} className="grid gap-x-16 gap-y-5 border-b border-border py-8 md:grid-cols-[1fr_auto_auto] md:items-end md:py-12">
              <p className="text-body text-pretty text-soft-foreground"><span className="block text-title-md font-medium text-foreground">{space.name}</span>{lengthLabel(space.minMinutes)}부터 {lengthLabel(info.booking.unit)}씩 늘려요.</p>
              <Hourly name="평일" amount={space.price} />
              <Hourly name="토 · 일" amount={space.weekendPrice} />
            </li>
          ))}
        </ul>
      </section>
      {info.gear.length ? (
        <section className={cn(container, 'pt-24 md:pt-40')}>
          <h2 className={sectionTitle}>함께 빌리는 것</h2>
          <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 md:mt-10 md:grid-cols-6 md:gap-x-5">
            {info.gear.map(({ id, name, text, price, per, image }) => (
              <li key={id}>
                <Photo image={image} alt="" sizes="(min-width: 768px) 16vw, 50vw" className="aspect-square w-full" />
                <p className="mt-3 text-body font-medium">{name}</p>
                <p className="text-label tabular-nums">{won(price)}{per === 'hour' ? <span className="ml-1.5 text-muted-foreground">{PER.hour}</span> : null}</p>
                <p className="mt-1.5 text-label text-pretty text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <div className={cn(container, 'grid gap-14 pt-24 md:grid-cols-2 md:gap-16 md:pt-40')}>
        <section>
          <h2 className={sectionTitle}>여는 시간</h2>
          <HoursTable hours={info.hours} className="mt-5" />
          <p className="mt-4 text-label text-pretty text-muted-foreground">앞뒤 예약 사이에는 준비와 정리로 {lengthLabel(info.booking.before + info.booking.after)}을 비워요. 이 시간은 요금에 들어가지 않아요. 밤 12시를 넘기는 예약은 받지 않아요.</p>
        </section>
        <section>
          <h2 className={sectionTitle}>취소하면</h2>
          <dl className="mt-5 border-t border-foreground text-body">
            {info.refunds.map(({ when, back }) => <div key={when} className="flex justify-between gap-4 border-b border-border py-3.5"><dt className="text-soft-foreground">{when}</dt><dd className="text-right">{back}</dd></div>)}
          </dl>
          <p className="mt-4 text-label text-pretty text-muted-foreground">비가 오면: {info.rules.rain}</p>
        </section>
      </div>
    </div>
  )
}

const Hourly = ({ name, amount }: { name: string; amount: number }) => (
  <p className="flex items-baseline justify-between gap-6 md:block md:text-right">
    <span className="text-label text-muted-foreground">{name}</span>
    <span className="numeral block text-[2.5rem] leading-none md:mt-2 md:text-[4rem]">{amount.toLocaleString('ko-KR')}<span className="ml-1 font-sans text-body tracking-normal">원</span></span>
  </p>
)
