'use server'

import { dayLabel, kstToday, workSpans } from '@/lib/booking'
import { spaceSchema } from '@/lib/rooftop'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, rooftopAction, readRooftop, recordId, toResource } from '@/server/rooftop'
import { bookingRepository, resourceRepository } from '@/server/repository'
import type { AdminSpaceAPI } from '../types'

const _save: AdminSpaceAPI['save'] = (id, space) =>
  rooftopAction(async () => {
    await requireAdmin()
    const parsed = spaceSchema.parse(space)
    assertUploaded(parsed)
    const { input, rates } = toResource(parsed)
    if (id === null) {
      await resourceRepository.create(input, rates)
      return
    }
    const spaceId = recordId.parse(id)
    const upcoming = await bookingRepository.upcomingDays(kstToday(), spaceId)
    if (!parsed.active && upcoming.length)
      throw new ActionError('남은 예약이 있는 공간이에요. 예약을 마치거나 취소한 뒤 숨겨 주세요.')
    if (upcoming.length) {
      const { hours } = await readRooftop()
      const before = (await resourceRepository.findRates([spaceId])).get(spaceId)!
      const lost = upcoming.find((day) => workSpans(hours, before, day).length && !workSpans(hours, rates, day).length)
      if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 날로 바꿔 주세요.`)
    }
    if (!(await resourceRepository.update(spaceId, input, rates))) throw new ActionError('공간을 찾지 못했어요.')
  })

export const save = createAction(_save)
