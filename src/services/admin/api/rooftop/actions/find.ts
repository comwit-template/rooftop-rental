'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { questionRepository } from '@/server/repository'
import { readRooftop, rooftopAction } from '@/server/rooftop'
import type { AdminRooftopAPI } from '../types'

const _find: AdminRooftopAPI['find'] = () =>
  rooftopAction(async () => {
    await requireAdmin()
    const [rooftop, questions] = await Promise.all([readRooftop(), questionRepository.findAll()])
    return { rooftop, questions }
  })

export const find = createAction(_find)
