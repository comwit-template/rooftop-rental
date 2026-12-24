import type { Query } from '@comwit/state'
import type { RooftopView } from '@/lib/rooftop'

export type RooftopState = { view: Query<RooftopView | null> }
export type RooftopActions = { refresh(): Promise<void> }
