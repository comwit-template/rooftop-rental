'use client'

import { useMemo } from 'react'
import { addDays, clock, dayLabel, daysBetween, type Day } from '@/lib/booking'
import { cn } from '@/lib/utils'
import { sunsetCurve, type Place } from '@/lib/rooftop'

const DAYS = 365
const [WIDTH, HEIGHT] = [1200, 360]

/**
 * from 부터 한 해의 해 지는 시각. 가로는 날짜, 세로는 시각이고 아래로 갈수록 늦다.
 * 곡선 위는 노을 진 하늘, 아래는 밤이다. 해를 끌거나 화살표 키로 날짜를 옮긴다.
 */
export function YearCurve({ place, from, day, onChange }: { place: Place; from: Day; day: Day; onChange(day: Day): void }) {
  const { points, top, bottom, months } = useMemo(() => {
    const all = Array.from({ length: DAYS }, (_, index) => sunsetCurve(addDays(from, index), { latitude: place.latitude, longitude: place.longitude }))
    const days = all.map((_, index) => addDays(from, index))
    return { points: all, top: Math.min(...all) - 40, bottom: Math.max(...all) + 50, months: days.flatMap((one, index) => (one.endsWith('-01') && index > 14 && index < DAYS - 14 ? [{ index, name: `${Number(one.slice(5, 7))}월` }] : [])) }
  }, [from, place.latitude, place.longitude])
  const x = (index: number) => (index / (DAYS - 1)) * WIDTH
  const y = (minute: number) => ((minute - top) / (bottom - top)) * HEIGHT
  const at = Math.min(DAYS - 1, Math.max(0, daysBetween(from, day)))
  const line = points.map((minute, index) => `${index ? 'L' : 'M'}${x(index).toFixed(1)} ${y(minute).toFixed(1)}`).join('')
  return (
    <div className="mt-10 md:mt-14">
      <div className="relative h-56 bg-linear-to-b from-[#f4c9ab] via-apricot to-rose md:h-[23rem]">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full">
          <path d={`${line}L${WIDTH} ${HEIGHT}L0 ${HEIGHT}Z`} fill="var(--night)" />
        </svg>
        {/* 해. 지평선 아래로 반쯤 잠겨 보이게 곡선 위에 얹는다. */}
        <span aria-hidden="true" style={{ left: `${(at / (DAYS - 1)) * 100}%`, top: `${(y(points[at]) / HEIGHT) * 100}%` }} className="pointer-events-none absolute size-7 -translate-1/2 rounded-full bg-white shadow-[0_0_0_10px_rgb(255_255_255/0.28),0_0_50px_18px_rgb(255_225_190/0.6)] md:size-9" />
        <input
          type="range"
          min={0}
          max={DAYS - 1}
          value={at}
          aria-label="날짜"
          aria-valuetext={`${dayLabel(day)}, ${clock(Math.round(points[at]))}`}
          onChange={(event) => onChange(addDays(from, Number(event.target.value)))}
          className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
        />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-5 text-label text-white/80 sm:left-10">해를 옮겨 보세요</span>
      </div>
      <div aria-hidden="true" className="relative mt-3 h-5 text-caption text-muted-foreground">
        {months.map(({ index, name }, order) => (
          <span key={index} style={{ left: `${(index / (DAYS - 1)) * 100}%` }} className={cn('absolute -translate-x-1/2', order % 2 && 'max-md:hidden')}>{name}</span>
        ))}
      </div>
    </div>
  )
}
