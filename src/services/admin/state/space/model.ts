import { model, query } from '@comwit/state'
import { adminSpace, type AdminSpace } from '@/services/admin/api/space'
import type { AdminSpaceState } from './types'

export const space = model<AdminSpaceState>({
  spaces: query<AdminSpace[]>({ initialData: [], queryFn: () => adminSpace.findAll() }),
  busy: false,
})
