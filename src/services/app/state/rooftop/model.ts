import { model, query } from '@comwit/state'
import type { RooftopView } from '@/lib/rooftop'
import { rooftopApi } from '../source'
import type { RooftopState } from './types'

export const rooftop = model<RooftopState>({
  view: query<RooftopView | null>({ initialData: null, queryFn: () => rooftopApi.find() }),
})
