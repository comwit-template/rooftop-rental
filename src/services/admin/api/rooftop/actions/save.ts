'use server'

import { dayLabel, kstToday, openSpans } from '@/lib/booking'
import { rooftopSchema, questionsSchema } from '@/lib/rooftop'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, rooftopAction, readRooftop } from '@/server/rooftop'
import { bookingRepository, questionRepository, siteRepository } from '@/server/repository'
import type { AdminRooftopAPI } from '../types'

const _save: AdminRooftopAPI['save'] = (content) =>
  rooftopAction(async () => {
    await requireAdmin()
    const [rooftop, questions] = [rooftopSchema.parse(content.rooftop), questionsSchema.parse(content.questions)]
    assertUploaded(rooftop)
    // 예약이 남은 날을 모르고 쉬는 날로 바꾸지 않게 한다.
    const [before, upcoming] = await Promise.all([readRooftop(), bookingRepository.upcomingDays(kstToday())])
    const lost = upcoming.find((day) => openSpans(before.hours, day).length && !openSpans(rooftop.hours, day).length)
    if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 날로 바꿔 주세요.`)
    await siteRepository.save(rooftop)
    await questionRepository.saveAll(questions)
  })

export const save = createAction(_save)
