'use client'

import { cn } from '@/lib/utils'
import { container, pageTitle, Rows, RuleRows, sectionTitle } from '@/services/app/_components'
import { useRooftop } from '@/services/app/state/rooftop'

/** 비, 소리, 불의 기준을 맨 위에 두고 안전, 쓰는 방법, 취소를 잇는다. */
export default function GuidePage() {
  const rooftop = useRooftop((state) => ({ view: state.view.suspend() }))
  if (!rooftop.view.data) return null
  const { rules, safety, guides, refunds } = rooftop.view.data.rooftop
  return (
    <div className={cn(container, 'pt-8 pb-24 md:pt-14 md:pb-40')}>
      <h1 className={pageTitle}>이용 안내</h1>
      <div className="mt-10 grid gap-16 md:mt-20 md:gap-28">
        <Part title="예약하기 전에"><RuleRows rules={rules} /></Part>
        {safety.length ? <Part title="안전"><Rows rows={safety} /></Part> : null}
        {guides.length ? <Part title="이용 당일"><Rows rows={guides} /></Part> : null}
        {refunds.length ? <Part title="취소 시 환불 기준"><Rows rows={refunds.map(({ when, back }) => ({ title: when, text: back }))} /></Part> : null}
      </div>
    </div>
  )
}

const Part = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="grid gap-5 md:grid-cols-12">
    <h2 className={cn(sectionTitle, 'md:col-span-5')}>{title}</h2>
    <div className="md:col-span-7">{children}</div>
  </section>
)
