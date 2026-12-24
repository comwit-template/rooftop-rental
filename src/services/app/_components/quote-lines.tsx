import { won, type Quote } from '@/lib/rooftop'
import { cn } from '@/lib/utils'

/** 값 내역과 총액. 요금 계산기, 예약, 예약 확인이 함께 쓴다. 색은 글자색을 이어받아 어두운 바탕에서도 쓴다. */
export function QuoteLines({ lines, total, className }: Quote & { className?: string }) {
  return (
    <dl className={cn('border-t border-current/60', className)}>
      {lines.map(({ label, detail, amount }) => (
        <div key={label} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-current/15 py-3">
          <dt className="text-body">{label}<span className="mt-0.5 block text-caption opacity-75 tabular-nums">{detail}</span></dt>
          <dd className="text-body tabular-nums">{won(amount)}</dd>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-4 pt-4">
        <dt className="text-body font-medium">총액</dt>
        <dd aria-live="polite" className="numeral text-[2rem] leading-tight font-[300]">{won(total)}</dd>
      </div>
    </dl>
  )
}
