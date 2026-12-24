'use client'

import type { Rooftop, Sky } from '@/lib/rooftop'
import { cn } from '@/lib/utils'
import { Button } from '@/lib/components/ui/button'
import { AdminSection, ImageField, RowsEditor, TextInput } from '@/services/admin/_components'

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1)

/** 첫 화면의 하늘. 그 달에 쓰는 사진을 날마다 차례로 바꾼다. */
export function SkySection({ skies, note, onChange }: { skies: Sky[]; note: string; onChange(change: Partial<Rooftop>): void }) {
  return (
    <AdminSection title="하늘 사진" description="삼각대를 세워 두고 같은 자리에서 다른 날 찍어 주세요. 난간과 식탁의 자리가 같아야 날짜를 넘길 때 하늘만 바뀌어요.">
      <TextInput label="하늘 안내" value={note} helperText="그날 날씨에 따라 다르다고 적어 주세요." onChange={(skyNote) => onChange({ skyNote })} />
      <RowsEditor rows={skies} noun="하늘" blank={(): Sky => ({ ...skies[0], id: crypto.randomUUID().slice(0, 8), name: '', months: [] })} onChange={(next) => onChange({ skies: next })}>
        {(row, change) => (
          <>
            <div className="sm:col-span-2"><TextInput label="하늘 이름" value={row.name} placeholder="옅은 구름" onChange={(name) => change({ name })} /></div>
            <div role="group" aria-label={`${row.name} 사진을 쓰는 달`} className="sm:col-span-2">
              <p className="mb-2 text-label font-semibold">쓰는 달</p>
              <div className="flex flex-wrap gap-1.5">
                {MONTHS.map((month) => {
                  const on = row.months.includes(month)
                  return (
                    <Button key={month} type="button" variant="outline" aria-pressed={on} onClick={() => change({ months: on ? row.months.filter((one) => one !== month) : [...row.months, month].sort((a, b) => a - b) })} className={cn('h-10 px-3.5', on ? 'border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground' : 'bg-card')}>{month}월</Button>
                  )
                })}
              </div>
            </div>
            <ImageField label="넓은 화면 (가로 16:9)" image={row.image} onChange={(image) => image && change({ image })} />
            <ImageField label="휴대폰 (세로 9:16)" image={row.mobileImage} onChange={(mobileImage) => mobileImage && change({ mobileImage })} />
          </>
        )}
      </RowsEditor>
    </AdminSection>
  )
}
