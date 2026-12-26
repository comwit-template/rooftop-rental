'use client'

import type { Gear } from '@/lib/rooftop'
import { GearGrid, pageTitle } from '@/services/app/_components'
import type { Draft } from './use-draft'

export function GearStep({ gear, draft }: { gear: Gear[]; draft: Draft }) {
  return (
    <>
      <h1 className={pageTitle}>대여 물품 선택</h1>
      <p className="mt-2 text-body text-soft-foreground">필요한 물품만 선택하면 옥상에 미리 준비합니다. 대여하지 않아도 예약할 수 있습니다.</p>
      <GearGrid gear={gear} picked={draft.gear} onChange={(id, count) => draft.go({ gear: { ...draft.gear, [id]: count } })} className="mt-8 sm:grid-cols-3" />
    </>
  )
}
