'use client'

import { Skeleton } from '@/lib/components/ui/skeleton'
import { AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { useAdminRooftop } from '@/services/admin/state/rooftop'
import { RooftopForm } from './rooftop-form'

export default function AdminRooftop() {
  const rooftop = useAdminRooftop((state) => ({ content: state.content.load(), busy: state.busy, actions: state.actions }))
  const { data, isError, error } = rooftop.content
  return (
    <AdminPage width="4xl">
      <AdminPageHeader title="루프탑 정보" />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      {data ? <RooftopForm key={JSON.stringify(data.questions.map(({ id }) => id))} initial={data} busy={rooftop.busy} onSave={rooftop.actions.save} /> : isError ? null : <Skeleton className="h-96 w-full rounded-card" />}
    </AdminPage>
  )
}
