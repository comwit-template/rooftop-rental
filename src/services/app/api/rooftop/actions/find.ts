'use server'

import { createAction } from '@/lib/utils'
import { questionRepository, resourceRepository } from '@/server/repository'
import { presentSpace, readRooftop, rooftopAction } from '@/server/rooftop'
import type { RooftopAPI } from '../types'

const _find: RooftopAPI['find'] = () =>
  rooftopAction(async () => {
    const [rooftop, rows, questions] = await Promise.all([
      readRooftop(),
      resourceRepository.findAll({ active: true }),
      questionRepository.findAll(),
    ])
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    return { rooftop, spaces: rows.map((row) => presentSpace(row, rates.get(row.id)!)), questions }
  })

export const find = createAction(_find)
