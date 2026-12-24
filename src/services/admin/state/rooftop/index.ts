'use client'

export * from './types'

import { create } from '@comwit/state'
import { saveActions } from './actions/save'
import { rooftop } from './model'
import type { AdminRooftopActions, AdminRooftopState } from './types'

export const useAdminRooftop = create<AdminRooftopState, AdminRooftopActions>(rooftop, { actions: [saveActions] })
