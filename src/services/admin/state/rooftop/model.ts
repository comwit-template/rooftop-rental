import { model, query } from '@comwit/state'
import { adminRooftop, type RooftopContent } from '@/services/admin/api/rooftop'
import type { AdminRooftopState } from './types'

export const rooftop = model<AdminRooftopState>({
  content: query<RooftopContent | null>({ initialData: null, queryFn: () => adminRooftop.find() }),
  busy: false,
})
