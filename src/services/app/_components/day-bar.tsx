import { clock, type Minute, type Span } from '@/lib/booking'
import { cn } from '@/lib/utils'

/**
 * 하루를 낮에서 밤으로 물들인 띠. 해 지는 시각에 해가 걸려 있다.
 * 고른 시간만 짙고 나머지는 옅다. 찬 시간은 빗금이다.
 */
export function DayBar({ from, to, sunset, picked, busy = [], className }: { from: Minute; to: Minute; sunset: Minute; picked: Span | null; busy?: Span[]; className?: string }) {
  const at = (minute: Minute) => ((Math.min(to, Math.max(from, minute)) - from) / (to - from)) * 100
  const band = ([a, b]: Span) => ({ left: `${at(a)}%`, width: `${at(b) - at(a)}%` })
  const sky = { background: `linear-gradient(to right, #f3d9c6, var(--apricot) ${at(sunset) - 6}%, var(--rose) ${at(sunset) + 3}%, #4a4a7c ${at(sunset + 45)}%, var(--night) ${at(sunset + 110)}%)` }
  const marks = [from, ...(picked ?? []), to].filter((minute, index, all) => all.indexOf(minute) === index)
  return (
    <div aria-hidden="true" className={cn('relative pt-7 pb-6', className)}>
      <span className="absolute top-0 -translate-x-1/2 text-caption whitespace-nowrap text-apricot-ink" style={{ left: `${at(sunset)}%` }}>{clock(sunset)} 해 짐</span>
      <div className="relative h-9 overflow-hidden rounded-pill" style={sky}>
        {picked ? (
          <>
            <span style={{ left: 0, width: `${at(picked[0])}%` }} className="absolute inset-y-0 bg-background/75" />
            <span style={{ left: `${at(picked[1])}%`, right: 0 }} className="absolute inset-y-0 bg-background/75" />
          </>
        ) : null}
        {busy.map((span) => <span key={span[0]} style={band(span)} className="hatch absolute inset-y-0 bg-background/85" />)}
        <span style={{ left: `${at(sunset)}%` }} className="absolute top-1/2 size-3.5 -translate-1/2 rounded-full bg-white" />
      </div>
      {marks.map((minute) => (
        <span key={minute} style={{ left: `${at(minute)}%` }} className={cn('absolute bottom-0 text-caption tabular-nums', minute === from ? '' : minute === to ? '-translate-x-full' : '-translate-x-1/2', picked?.includes(minute) ? 'font-medium' : 'text-muted-foreground', !picked?.includes(minute) && picked?.some((edge) => Math.abs(at(edge) - at(minute)) < 12) && 'hidden')}>{clock(minute)}</span>
      ))}
    </div>
  )
}
