'use client'

export * from './types'

import { create } from '@comwit/state'
import { loadActions } from './actions/load'
import { rooftop } from './model'
import type { RooftopActions, RooftopState } from './types'

export const useRooftop = create<RooftopState, RooftopActions>(rooftop, { actions: [loadActions] })
