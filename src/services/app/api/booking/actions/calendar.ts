'use server'

import { createAction } from '@/lib/utils'
import { bookableRange, rooftopAction, publicSheets, readRooftop, readSheets } from '@/server/rooftop'
import { resourceRepository } from '@/server/repository'
import type { BookingAPI } from '../types'

const _calendar: BookingAPI['calendar'] = () =>
  rooftopAction(async () => {
    const [rooftop, spaces] = await Promise.all([readRooftop(), resourceRepository.findAll({ active: true })])
    const { now, until } = bookableRange(rooftop)
    const sheets = await readSheets(rooftop, spaces.map(({ id }) => id), now.day, until)
    return { now, spaces: Object.fromEntries([...sheets].map(([id, list]) => [id, publicSheets(list)])) }
  })

export const calendar = createAction(_calendar)
