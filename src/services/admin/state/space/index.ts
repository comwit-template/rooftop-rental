'use client'

export * from './types'

import { create } from '@comwit/state'
import { manageActions } from './actions/manage'
import { space } from './model'
import type { AdminSpaceActions, AdminSpaceState } from './types'

export const useAdminSpace = create<AdminSpaceState, AdminSpaceActions>(space, { actions: [manageActions] })
