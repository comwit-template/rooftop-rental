import type { Query } from '@comwit/state'
import type { RooftopContent } from '@/services/admin/api/rooftop'

export type { EditedQuestion, RooftopContent } from '@/services/admin/api/rooftop'
export type AdminRooftopState = { content: Query<RooftopContent | null>; busy: boolean }
export type AdminRooftopActions = { save(content: RooftopContent): Promise<void> }
