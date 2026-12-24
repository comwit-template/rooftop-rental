'use client'

import Link from 'next/link'
import { clock, dayLabel, lengthLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { openRange, skyOn, sunsetAt, type Booking, type Rooftop } from '@/lib/rooftop'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, DayBar, pageTitle, QuoteLines, Rows, RuleRows } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

const HEADS: Record<Booking['status'], { title: string; text: string }> = {
  requested: { title: '신청이 들어갔어요', text: '확인하고 있어요. 확정하면 적어 주신 번호로 입금 방법과 함께 알려 드려요.' },
  confirmed: { title: '예약이 확정됐어요', text: '예약한 시각부터 올라오실 수 있어요.' },
  cancelled: { title: '취소한 예약이에요', text: '다른 날이 필요하면 다시 골라 주세요.' },
  done: { title: '이용을 마쳤어요', text: '두고 가신 물건이 있으면 전화로 알려 주세요.' },
}

/** 예약한 날의 하늘과 해 지는 시각을 맨 위에 보여 준다. */
export function BookingCard({ booking: item, rooftop }: { booking: Booking; rooftop: Rooftop }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const sky = skyOn(rooftop.skies, item.day)
  const sunset = sunsetAt(item.day, rooftop.location)
  const { from, to } = openRange(rooftop)
  const rows = [
    ['예약번호', item.code],
    ['공간', item.spaceName],
    ['인원', `${item.people}명`],
    ['예약자', `${item.name} · ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.memo ? [['미리 한 말', item.memo]] : []),
    ['오시는 곳', rooftop.location.address],
  ]
  return (
    <div className="pb-24 md:pb-36">
      <div className={cn('relative h-64 overflow-hidden bg-rose text-white md:h-[26rem]', item.status === 'cancelled' && 'opacity-50 grayscale')}>
        <img src={sky.image.url} width={sky.image.width} height={sky.image.height} alt="" className="absolute inset-x-0 top-0 h-[150%] w-full max-w-none object-cover object-top" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <p className="text-body md:text-title-md">{dayLabel(item.day)}, 해 지는 시각</p>
          <p className="numeral text-[6rem] leading-none font-[100] md:text-[12rem]">{clock(sunset)}</p>
        </div>
      </div>
      <div className={cn(container, 'grid gap-12 pt-8 md:pt-12 lg:grid-cols-[1fr_24rem] lg:gap-20')}>
        <div>
          <h1 className={pageTitle}>{head.title}</h1>
          <p className="mt-2 text-body text-pretty text-soft-foreground">{head.text}</p>
          <p className={cn('mt-9 text-title-lg font-normal', item.status === 'cancelled' && 'text-muted-foreground')}>{dayLabel(item.day)}, {lengthLabel(item.minutes)}</p>
          <p className={cn('numeral mt-2 text-[2.75rem] leading-none md:text-[4rem]', item.status === 'cancelled' && 'text-muted-foreground line-through decoration-1')}>{clock(item.start)} – {clock(item.start + item.minutes)}</p>
          <DayBar from={from} to={to} sunset={sunset} picked={[item.start, item.start + item.minutes]} className="mt-7" />
          {sampleSite ? <p className="mt-7 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">견본이라 실제로는 접수되지 않았어요. 이 브라우저에만 남아 있어요.</p> : null}
          <dl className="mt-8 border-t border-foreground">
            {rows.map(([name, value]) => (
              <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="text-label text-muted-foreground">{name}</dt>
                <dd className={cn('text-body whitespace-pre-line', name === '예약번호' && 'font-medium tracking-wider')}>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-7 flex flex-wrap gap-2">
            <Button type="button" variant="outline" className="h-12 px-5" onClick={() => booking.actions.show(null)}>다른 예약 찾기</Button>
            {item.status === 'requested' ? (
              <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>신청 취소</Button>
            ) : null}
            {live ? null : <Button asChild className="h-12 px-5"><Link href="/reserve">다시 예약하기</Link></Button>}
          </div>
          {item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">시각을 바꾸거나 취소하려면 <a href={`tel:${rooftop.contact.phone}`} className="tabular-nums underline underline-offset-4">{rooftop.contact.phone}</a>로 전화해 주세요.</p> : null}
        </div>
        <aside className="self-start">
          <QuoteLines lines={item.lines} total={item.total} />
          <h2 className="mt-12 text-title-md font-medium">쓰시기 전에</h2>
          <RuleRows rules={rooftop.rules} className="mt-3" />
          {rooftop.guides.length ? <Rows rows={rooftop.guides} className="border-t-0" /> : null}
        </aside>
      </div>
    </div>
  )
}
