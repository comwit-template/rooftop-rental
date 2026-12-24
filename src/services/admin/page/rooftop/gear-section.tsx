'use client'

import { PER, type Gear, type Rooftop } from '@/lib/rooftop'
import { AdminSection, ImageField, NumberInput, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'

const newId = () => crypto.randomUUID().slice(0, 8)

/** 함께 빌려주는 물건. 요금 화면과 예약의 총액이 모두 이 목록을 쓴다. */
export function GearSection({ rooftop, onChange }: { rooftop: Rooftop; onChange(gear: Gear[]): void }) {
  return (
    <AdminSection title="함께 빌리는 것" description="개수는 한 예약에 빌려줄 수 있는 만큼 적어 주세요. 술은 넣지 마세요. 이 사이트에서는 술을 팔지 않아요.">
      <RowsEditor rows={rooftop.gear} noun="물건" blank={(): Gear => ({ id: newId(), name: '', text: '', price: 0, per: 'use', count: 1, image: rooftop.gear[0]?.image ?? rooftop.location.image })} onChange={onChange}>
        {(row, change) => (
          <>
            <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
            <TextInput label="설명" value={row.text} onChange={(text) => change({ text })} />
            <NumberInput label="요금" unit="원" value={row.price} onChange={(price) => change({ price })} />
            <NumberInput label="빌려줄 수 있는 개수" unit="개" value={row.count} onChange={(count) => change({ count })} />
            <PickChips label="요금 세는 방법" options={Object.values(PER)} value={PER[row.per]} onChange={(label) => change({ per: label === PER.hour ? 'hour' : 'use' })} />
            <ImageField label="사진 (정사각형)" image={row.image} onChange={(image) => image && change({ image })} />
          </>
        )}
      </RowsEditor>
    </AdminSection>
  )
}
