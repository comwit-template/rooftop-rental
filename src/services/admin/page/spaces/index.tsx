'use client'

import { useState } from 'react'
import { ArrowDownIcon, ArrowUpIcon, PlusIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/lib/components/ui/sheet'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { lengthLabel, WEEKDAYS } from '@/lib/booking'
import { won, type SpaceInput } from '@/lib/rooftop'
import { cn } from '@/lib/utils'
import { AdminPage, AdminPageHeader, adminCard, moved } from '@/services/admin/_components'
import { useAdminSpace } from '@/services/admin/state/space'
import { SpaceForm } from './space-form'

const NO_PHOTO = { url: '', width: 1536, height: 1024 }
const blank = (): SpaceInput => ({
  name: '', line: '', text: '', price: 0, weekendPrice: 0, basePeople: 8, maxPeople: 16, extraPrice: 0, minMinutes: 180, maxMinutes: 480,
  image: NO_PHOTO, specs: [{ name: '면적', value: '' }, { name: '정원', value: '' }, { name: '난간 높이', value: '' }], included: [], active: true,
  week: Array.from({ length: 7 }, () => ({ open: true, opensAt: 780, closesAt: 1380 })),
})

export default function AdminSpaces() {
  const space = useAdminSpace((state) => ({ spaces: state.spaces.load(), actions: state.actions }))
  const [editing, setEditing] = useState<{ id: string | null; space: SpaceInput } | null>(null)
  const { data, isSuccess, isError, error } = space.spaces
  return (
    <AdminPage>
      <AdminPageHeader title="공간과 요금" action={<Button type="button" className="h-11 px-5" onClick={() => setEditing({ id: null, space: blank() })}><PlusIcon /> 공간 더하기</Button>} />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      <ul className="space-y-4">
        {!isSuccess && !isError ? [0, 1].map((index) => <li key={index}><Skeleton className="h-60 w-full rounded-card" /></li>) : null}
        {data.map(({ id, ...item }, index) => {
          const move = (to: number) => space.actions.reorder(moved(data, index, to).map((other) => other.id))
          return (
            <li key={id} className={cn(adminCard, 'p-4 sm:p-6', !item.active && 'bg-secondary')}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-title-lg font-normal">{item.name}{item.active ? null : <span className="ml-2 text-label text-muted-foreground">숨김</span>}</h2>
                  <p className="mt-0.5 text-body-sm text-soft-foreground">{item.line}</p>
                </div>
                <span className="flex shrink-0">
                  <Button type="button" variant="ghost" size="icon" disabled={index === 0} onClick={() => move(index - 1)} aria-label={`${item.name} 앞으로`}><ArrowUpIcon /></Button>
                  <Button type="button" variant="ghost" size="icon" disabled={index === data.length - 1} onClick={() => move(index + 1)} aria-label={`${item.name} 뒤로`}><ArrowDownIcon /></Button>
                </span>
              </div>
              <img src={item.image.thumb ?? item.image.url} alt="" className="mt-4 aspect-[3/2] w-full object-cover sm:max-w-sm" />
              <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-border pt-4 text-label sm:grid-cols-5">
                {[
                  ['평일 한 시간', won(item.price)],
                  ['토·일 한 시간', won(item.weekendPrice)],
                  ['최소', lengthLabel(item.minMinutes)],
                  ['인원', `${item.basePeople}명, 최대 ${item.maxPeople}명`],
                  ['인원 추가', `한 명에 ${won(item.extraPrice)}`],
                ].map(([name, value]) => <div key={name}><dt className="text-caption text-muted-foreground">{name}</dt><dd className="mt-0.5 font-medium tabular-nums">{value}</dd></div>)}
              </dl>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-label text-soft-foreground">{[1, 2, 3, 4, 5, 6, 0].filter((day) => item.week[day].open).map((day) => WEEKDAYS[day]).join(' · ')}</p>
                <Button type="button" variant="outline" className="h-11 bg-card px-5" onClick={() => setEditing({ id, space: item })} aria-label={`${item.name} 고치기`}>고치기</Button>
              </div>
            </li>
          )
        })}
      </ul>
      <Sheet open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent side="right" glassVariant="frosted" className="flex w-full flex-col gap-0 bg-background p-0 sm:max-w-3xl">
          <SheetHeader className="border-b border-border px-6 py-5">
            <SheetTitle className="text-title-lg">{editing?.id ? `${editing.space.name} 고치기` : '공간 더하기'}</SheetTitle>
            <SheetDescription className="sr-only">저장하면 사이트에 바로 보여요.</SheetDescription>
          </SheetHeader>
          {editing ? <SpaceForm key={editing.id} id={editing.id} initial={editing.space} onClose={() => setEditing(null)} /> : null}
        </SheetContent>
      </Sheet>
    </AdminPage>
  )
}
