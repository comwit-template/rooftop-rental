'use client'

import { clock, clockLabel, dayLabel, lengthLabel, MIDNIGHT } from '@/lib/booking'
import { DAY_NOTE, isWeekend, openRange, skyOn, won, type Rooftop, type Space } from '@/lib/rooftop'
import { Button } from '@/lib/components/ui/button'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { DayBar, pageTitle, RentCalendar, RuleRows, SpaceTabs, Stepper } from '@/services/app/_components'
import type { Draft } from './use-draft'

const picked = 'border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground'

/** 세 가지 기준 → 날짜 → 해 질 녘 세 시간이나 다른 시각 → 이용 시간과 인원 */
export function TimeStep({ rooftop, spaces, draft }: { rooftop: Rooftop; spaces: Space[]; draft: Draft }) {
  const { space, days, asked, askedDay, day, starts, evening, sunset, wanted, start, go } = draft
  const others = starts.filter((one) => one !== evening?.[0])
  const sky = day ? skyOn(rooftop.skies, day) : null
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h1 className={pageTitle}>대관 날짜와 시간</h1>
        <SpaceTabs spaces={spaces} value={space.id} onChange={({ slug }) => go({ space: slug })} />
      </div>
      {sampleSite ? <p className="mt-3 text-label text-soft-foreground">예약 체험용입니다. 실제 접수나 결제는 없습니다.</p> : null}
      <section aria-label="예약하기 전에" className="mt-6"><RuleRows rules={rooftop.rules} compact /></section>

      <div className="mt-10 grid gap-10 xl:grid-cols-[1fr_1.05fr] xl:gap-14">
        {days ? <RentCalendar key={space.id} days={days} value={day} onChange={(next) => go({ day: next, at: null })} /> : <Skeleton className="h-[29rem] w-full" />}
        <div aria-live="polite" id="times" className="scroll-mt-24">
          {day && sky && sunset !== null ? (
            <>
              <div className="relative -mx-5 h-60 overflow-hidden bg-rose text-white sm:mx-0">
                <img src={sky.image.url} width={sky.image.width} height={sky.image.height} alt="" className="absolute inset-x-0 top-0 h-[150%] w-full max-w-none object-cover object-top" />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-body">{dayLabel(day)}</p>
                  <p className="numeral text-[5.5rem] leading-none font-[100]">{clock(sunset)}</p>
                  <p className="mt-1 text-label">일몰 시각</p>
                </div>
              </div>
              {asked ? null : <p className="mt-4 text-label text-muted-foreground">{evening ? '일몰 시간대에 대관 가능한 가장 가까운 날짜입니다.' : '대관 가능한 가장 가까운 날짜입니다.'}</p>}
              {wanted !== null && start === null ? <p className="mt-4 text-label text-destructive">{clockLabel(wanted)}에는 시작할 수 없습니다. 다른 시간을 선택해 주세요.</p> : null}
              {evening ? (
                <Button type="button" variant="outline" aria-pressed={start === evening[0]} onClick={() => go({ day, at: evening[0], len: evening[1] - evening[0] })} className={cn('mt-4 flex h-auto w-full items-center justify-between gap-4 rounded-card border-foreground bg-card px-5 py-4 text-left', start === evening[0] && picked)}>
                  <span className="numeral text-[1.75rem] leading-none font-[300] sm:text-[2rem]">{clock(evening[0])} – {clock(evening[1])}</span>
                  <span className="text-label font-normal text-pretty">일몰 전후<br />추천 시간</span>
                </Button>
              ) : <p className="mt-4 text-body text-soft-foreground">일몰 시간대는 예약할 수 없습니다.</p>}
              {others.length ? (
                <>
                  <h2 className="mt-6 text-label font-medium">{evening ? '다른 시작 시간' : '예약 가능한 시작 시간'}</h2>
                  <ul className="mt-2.5 grid grid-cols-4 gap-2">
                    {others.map((one) => (
                      <li key={one}>
                        <Button type="button" variant="outline" aria-pressed={one === start} onClick={() => go({ day, at: one })} className={cn('h-11 w-full px-0 text-body font-normal tabular-nums', one === start ? picked : 'border-border bg-card')}>{clock(one)}</Button>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </>
          ) : (
            <p className="text-body text-muted-foreground xl:pt-3">
              {askedDay && askedDay.state !== 'open'
                ? `${dayLabel(askedDay.day)} · ${askedDay.state === 'away' ? `${space.name} 대관 불가 (최소 ${lengthLabel(space.minMinutes)})` : askedDay.state === 'closed' ? '휴무일' : DAY_NOTE[askedDay.state]}. 다른 날짜를 선택해 주세요.`
                : '달력에서 예약 가능한 날짜를 선택해 주세요.'}
            </p>
          )}
        </div>
      </div>
      {day && start !== null ? <Length rooftop={rooftop} draft={draft} /> : null}
    </>
  )
}

function Length({ rooftop, draft }: { rooftop: Rooftop; draft: Draft }) {
  const { space, day, sheet, start, sunset, minutes, lengths, people, go } = draft
  const at = lengths.indexOf(minutes)
  const end = start! + minutes
  const over = people - space.basePeople
  const { from, to } = openRange(rooftop)
  return (
    <section id="length" className="rise mt-12 scroll-mt-24 border-t border-foreground pt-7">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <p className="numeral text-[2.5rem] leading-none sm:text-[3.5rem]">{clock(start!)} – {clock(end)}</p>
        <div className="flex flex-wrap gap-3">
          <Stepper label="이용 시간" value={minutes} text={lengthLabel(minutes)} canLess={at > 0} canMore={at < lengths.length - 1} onLess={() => go({ len: lengths[at - 1] })} onMore={() => go({ len: lengths[at + 1] })} />
          <Stepper label="인원" value={people} text={`${people}명`} canLess={people > 1} canMore={people < space.maxPeople} onLess={() => go({ people: people - 1 })} onMore={() => go({ people: people + 1 })} />
        </div>
      </div>
      <DayBar from={from} to={to} sunset={sunset!} picked={[start!, end]} busy={sheet?.busy} className="mt-8" />
      <p className="mt-4 text-label text-pretty text-muted-foreground">
        {day && isWeekend(day) ? '주말' : '평일'} 시간당 {won(day && isWeekend(day) ? space.weekendPrice : space.price)}.{' '}
        {over > 0 && space.extraPrice ? `추가 인원 ${over}명 · 1명당 ${won(space.extraPrice)} (예약당 1회).` : `기본 ${space.basePeople}명 · 최대 ${space.maxPeople}명.`}
        {at === lengths.length - 1 && minutes < space.maxMinutes ? (end === MIDNIGHT ? ' 자정을 넘기는 예약은 받지 않습니다.' : ' 다음 예약이나 영업 종료 시간 때문에 더 연장할 수 없습니다.') : ''}
      </p>
    </section>
  )
}
