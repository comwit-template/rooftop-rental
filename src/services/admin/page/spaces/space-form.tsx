'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { Label } from '@/lib/components/ui/label'
import { Switch } from '@/lib/components/ui/switch'
import { spaceSchema, type SpaceInput } from '@/lib/rooftop'
import { fieldErrors } from '@/lib/form-errors'
import { ImageField, NumberInput, RowsEditor, TextInput, WeekEditor } from '@/services/admin/_components'
import { useAdminSpace } from '@/services/admin/state/space'

const filled = (list: string[]) => list.map((line) => line.trim()).filter(Boolean)
const title = 'text-title-md font-medium'

export function SpaceForm({ id, initial, onClose }: { id: string | null; initial: SpaceInput; onClose(): void }) {
  const admin = useAdminSpace((state) => ({ busy: state.busy, actions: state.actions }))
  const [space, setSpace] = useState(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (change: Partial<SpaceInput>) => {
    setErrors({})
    setSpace((now) => ({ ...now, ...change }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!space.image.url) return setErrors({ image: '공간 사진을 골라 주세요.' })
    const value = { ...space, included: filled(space.included) }
    const found = fieldErrors(spaceSchema, value)
    setErrors(found ?? {})
    if (!found && (await admin.actions.save(id, value))) onClose()
  }
  const problem = Object.values(errors)[0]

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-9 overflow-y-auto px-6 py-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="이름" value={space.name} onChange={(name) => set({ name })} error={errors.name} />
          <TextInput label="한 줄 소개" value={space.line} onChange={(line) => set({ line })} error={errors.line} />
          <div className="sm:col-span-2"><TextInput label="소개" multiline value={space.text} onChange={(text) => set({ text })} error={errors.text} /></div>
        </div>
        <section className="space-y-4">
          <h3 className={title}>요금과 인원</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberInput label="평일 한 시간" unit="원" value={space.price} onChange={(price) => set({ price })} error={errors.price} />
            <NumberInput label="토·일 한 시간" unit="원" value={space.weekendPrice} onChange={(weekendPrice) => set({ weekendPrice })} error={errors.weekendPrice} />
            <NumberInput label="최소 이용 시간" unit="분" value={space.minMinutes} helperText="180이면 세 시간부터 받아요. 해 질 녘으로 권하는 시간은 세 시간이에요." onChange={(minMinutes) => set({ minMinutes })} error={errors.minMinutes} />
            <NumberInput label="최대 이용 시간" unit="분" value={space.maxMinutes} onChange={(maxMinutes) => set({ maxMinutes })} error={errors.maxMinutes} />
            <NumberInput label="기준 인원" unit="명" value={space.basePeople} helperText="이 인원까지는 돈을 더 받지 않아요." onChange={(basePeople) => set({ basePeople })} error={errors.basePeople} />
            <NumberInput label="최대 인원" unit="명" value={space.maxPeople} helperText="건물에서 정한 정원을 넘지 않게 적어 주세요." onChange={(maxPeople) => set({ maxPeople })} error={errors.maxPeople} />
            <NumberInput label="인원 추가 요금" unit="원" value={space.extraPrice} helperText="기준을 넘은 한 명마다 한 번만 더 받아요. 이용 시간과 상관없어요." onChange={(extraPrice) => set({ extraPrice })} error={errors.extraPrice} />
          </div>
        </section>
        <section className="space-y-4">
          <h3 className={title}>사진</h3>
          <ImageField label="공간 (가로 3:2)" image={space.image.url ? space.image : null} onChange={(image) => image && set({ image })} error={errors.image} />
          <p className="text-body-sm text-muted-foreground">첫 화면의 하늘 사진은 루프탑 정보에서 바꿔요.</p>
        </section>
        <section className="space-y-4">
          <h3 className={title}>공간 정보</h3>
          <RowsEditor rows={space.specs} noun="항목" blank={() => ({ name: '', value: '' })} onChange={(specs) => set({ specs })}>
            {(row, change) => (
              <>
                <TextInput label="이름" value={row.name} placeholder="면적" onChange={(name) => change({ name })} />
                <TextInput label="값" value={row.value} placeholder="120㎡" onChange={(value) => change({ value })} />
              </>
            )}
          </RowsEditor>
          <TextInput label="요금에 들어 있는 것" multiline helperText="한 줄에 하나씩 적어 주세요." value={space.included.join('\n')} onChange={(value) => set({ included: value.split('\n') })} error={errors.included} />
        </section>
        <section className="space-y-3">
          <h3 className={title}>여는 시간</h3>
          <p className="text-body-sm text-muted-foreground">루프탑이 쉬는 날은 저절로 빠져요. 밤 12시까지만 열 수 있고, 자정을 넘기는 예약은 받지 않아요. 하루만 비울 때는 시간 막기에서 정해 주세요.</p>
          <WeekEditor week={space.week} onChange={(week) => set({ week })} />
          {errors.week ? <p role="alert" className="text-caption text-destructive">{errors.week}</p> : null}
        </section>
        <Label className="flex min-h-11 items-center justify-between gap-3 text-body font-medium">
          사이트에 보이고 예약 받기
          <Switch checked={space.active} onCheckedChange={(active) => set({ active })} />
        </Label>
      </div>
      <div className="border-t border-border px-6 py-4">
        {problem ? <p role="alert" className="mb-3 text-label text-destructive">{problem}</p> : null}
        <div className="flex gap-3">
          <Button type="submit" disabled={admin.busy} className="h-12 flex-1">{admin.busy ? '저장하는 중…' : '저장'}</Button>
          <Button type="button" variant="outline" className="h-12 bg-card px-6" onClick={onClose}>닫기</Button>
        </div>
      </div>
    </form>
  )
}
