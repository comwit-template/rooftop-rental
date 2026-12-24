import type { Query } from '@comwit/state'
import type { SpaceInput } from '@/lib/rooftop'
import type { AdminSpace } from '@/services/admin/api/space'

export type { AdminSpace } from '@/services/admin/api/space'
export type AdminSpaceState = { spaces: Query<AdminSpace[]>; busy: boolean }
export type AdminSpaceActions = {
  /** 저장하면 true. 실패하면 까닭을 알리고 false. */
  save(id: string | null, space: SpaceInput): Promise<boolean>
  reorder(ids: string[]): Promise<void>
}
