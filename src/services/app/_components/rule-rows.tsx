import type { Rooftop } from '@/lib/rooftop'
import { cn } from '@/lib/utils'
import { Rows } from './rows'

/** 날짜를 고르기 전에 보는 세 가지. 홈, 예약, 이용 안내가 같은 글을 쓴다. compact 는 예약에서 달력을 밀어내지 않게 줄인 모양이다. */
export function RuleRows({ rules, compact, className }: { rules: Rooftop['rules']; compact?: boolean; className?: string }) {
  const rows = [{ title: '우천 시', text: rules.rain }, { title: '스피커', text: rules.sound }, { title: '초와 난로', text: rules.fire }]
  if (!compact) return <Rows className={className} rows={rows} />
  return (
    <dl className={cn('grid gap-x-8 gap-y-2 border-y border-border py-4 text-label md:grid-cols-3', className)}>
      {rows.map(({ title, text }) => (
        <div key={title} className="grid grid-cols-[4.75rem_1fr] gap-x-2 md:grid-cols-1">
          <dt className="font-medium">{title}</dt>
          <dd className="text-pretty text-soft-foreground">{text}</dd>
        </div>
      ))}
    </dl>
  )
}
