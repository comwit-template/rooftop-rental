'use client'

import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@comwit/ui/icons'
import { addDays, clock, dayLabel, daysBetween, daysFrom, monthLabel, monthOf, shortDay, WEEKDAYS, weekday, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { focusRing } from '@/lib/interaction'
import { DAY_NOTE, type RentDay } from '@/lib/rooftop'
import { cn } from '@/lib/utils'

const WEEKS = 5

/**
 * 하루하루의 상태가 적힌 달력. 상태는 첫 화면과 같은 `rentDays` 로 정한다.
 * 날마다 그날 해 지는 시각을 적고, 해 질 녘이 비어 있으면 살구색 점을 찍는다.
 * 달로 끊지 않고 이번 주부터 다섯 주씩 보여 준다. 월말에 열어도 고를 날이 넉넉하다.
 */
export function RentCalendar({ days, value, onChange }: { days: RentDay[]; value: Day | null; onChange(day: Day): void }) {
  const today = days[0].day
  const last = days.at(-1)!.day
  const byDay = new Map(days.map((item) => [item.day, item]))
  const sunday = addDays(today, -weekday(today))
  const pageOf = (day: Day) => Math.floor(daysBetween(sunday, day) / (WEEKS * 7))
  const [page, setPage] = useState(() => pageOf(value ?? today))
  const first = addDays(sunday, page * WEEKS * 7)
  const cells = daysFrom(first, addDays(first, WEEKS * 7))
  const [from, to] = [monthOf(first < today ? today : first), monthOf(cells.at(-1)!)]

  /** 화살표로 하루씩, 위아래로 한 주씩 옮긴다. 누를 수 없는 날은 건너뛴다. */
  function move(event: React.KeyboardEvent<HTMLElement>) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key]
    const focused = (event.target as HTMLElement).dataset.day
    if (!step || !focused) return
    event.preventDefault()
    const box = event.currentTarget
    for (let day = addDays(focused, step); day >= today && day <= last; day = addDays(day, step)) {
      if (byDay.get(day)?.state !== 'open') continue
      setPage(pageOf(day))
      requestAnimationFrame(() => box.querySelector<HTMLButtonElement>(`button[data-day="${day}"]`)?.focus())
      return
    }
  }

  return (
    <div onKeyDown={move}>
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-title-lg font-normal">{monthLabel(from)}{to === from ? '' : ` – ${Number(to.slice(5))}월`}</h3>
        <div className="-mr-3 flex">
          <Button type="button" variant="ghost" className="size-11 p-0" disabled={page === 0} onClick={() => setPage(page - 1)} aria-label="앞의 다섯 주"><ChevronLeftIcon className="size-5" /></Button>
          <Button type="button" variant="ghost" className="size-11 p-0" disabled={page === pageOf(last)} onClick={() => setPage(page + 1)} aria-label="다음 다섯 주"><ChevronRightIcon className="size-5" /></Button>
        </div>
      </div>
      <div aria-hidden="true" className="mt-2 grid grid-cols-7 text-center text-caption text-muted-foreground">
        {WEEKDAYS.map((name) => <span key={name} className="py-2">{name}</span>)}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((day) => {
          const item = byDay.get(day)
          const state = item?.state
          const open = state === 'open'
          const on = day === value
          return (
            <button
              key={day}
              type="button"
              data-day={day}
              disabled={!open}
              aria-pressed={on}
              aria-label={[dayLabel(day), state ? DAY_NOTE[state] : '받지 않음', open && `해 지는 시각 ${clock(item!.sunset)}`, open && item!.evening && '해 질 녘 비어 있음'].filter(Boolean).join(', ')}
              onClick={() => onChange(day)}
              className={cn('relative flex h-17 flex-col items-center justify-center gap-0.5 border-t border-border text-center transition-colors duration-fast outline-none disabled:cursor-default focus-visible:z-raised', focusRing, on ? 'bg-primary text-primary-foreground' : open && 'hover:bg-primary-surface')}
            >
              <span className={cn('text-body tabular-nums', open ? 'font-medium' : 'text-subtle-foreground', (state === 'full' || state === 'away') && 'line-through decoration-1')}>{day.endsWith('-01') ? shortDay(day) : Number(day.slice(8))}</span>
              <span className={cn('text-[0.75rem] leading-4 whitespace-nowrap tabular-nums', on ? '' : open ? 'text-soft-foreground' : 'text-muted-foreground')}>{open ? clock(item!.sunset) : state ? DAY_NOTE[state] : ''}</span>
              {open && item!.evening ? <span aria-hidden="true" className="absolute top-1.5 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-apricot" /> : null}
            </button>
          )
        })}
      </div>
      <p className="mt-3 flex items-center gap-2 text-label text-muted-foreground"><span aria-hidden="true" className="size-1.5 rounded-full bg-apricot" />작은 숫자는 그날 해 지는 시각, 점은 해 질 녘이 비어 있는 날이에요.</p>
    </div>
  )
}
