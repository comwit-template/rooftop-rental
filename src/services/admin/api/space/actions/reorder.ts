'use server'

import { z } from 'zod'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { resourceRepository } from '@/server/repository'
import { recordId, rooftopAction } from '@/server/rooftop'
import type { AdminSpaceAPI } from '../types'

const _reorder: AdminSpaceAPI['reorder'] = (ids) =>
  rooftopAction(async () => {
    await requireAdmin()
    await resourceRepository.reorder(z.array(recordId).max(100).parse(ids))
  })

export const reorder = createAction(_reorder)
