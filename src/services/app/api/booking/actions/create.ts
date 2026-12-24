'use server'

import { addDays, momentOf, occupiedSpan, startProblem } from '@/lib/booking'
import { bookingCode, bookingSchema, eveningStarts, orderProblem, quote, readAnswers } from '@/lib/rooftop'
import { ActionError, createAction } from '@/lib/utils'
import { bookableRange, presentBooking, presentSpace, readSheets, readRooftop, rooftopAction } from '@/server/rooftop'
import { bookingRepository, questionRepository, resourceRepository } from '@/server/repository'
import type { BookingAPI } from '../types'

const HOUR = 60 * 60 * 1000
/** 한 번호로 한 시간에 받을 신청과, 홈페이지 전체가 한 시간에 받을 신청. */
const PER_PHONE = 5
const PER_SITE = 60

const _create: BookingAPI['create'] = (request) =>
  rooftopAction(async () => {
    const { spaceId, day, start, minutes, people, gear, total, agreed: _agreed, answers, ...person } = bookingSchema.parse(request)
    const [rooftop, resource, rates, questions] = await Promise.all([
      readRooftop(),
      resourceRepository.findById(spaceId),
      resourceRepository.findRates([spaceId]),
      questionRepository.findAll(),
    ])
    if (!resource?.active || resource.unit !== 'time') throw new ActionError('지금은 빌려주지 않는 공간이에요. 다시 골라 주세요.')
    const space = presentSpace(resource, rates.get(spaceId)!)
    const wrong = orderProblem(space, rooftop.gear, rooftop.booking.unit, { minutes, people, gear })
    if (wrong) throw new ActionError(wrong)

    const { now, until } = bookableRange(rooftop)
    const sheet = day >= now.day && day < until ? (await readSheets(rooftop, [spaceId], day, addDays(day, 1))).get(spaceId)![0] : undefined
    const problem = startProblem(sheet, start, minutes, rooftop.booking, now, sheet && eveningStarts(rooftop, space, sheet))
    if (problem) throw new ActionError(problem)
    // 총액은 손님이 보낸 값을 믿지 않고 다시 계산한다. 본 값과 다르면 받지 않는다.
    const price = quote(space, rooftop.gear, { day, minutes, people, gear })
    if (price.total !== total) throw new ActionError('그 사이 요금이 바뀌었어요. 화면을 새로 열어 총액을 다시 확인해 주세요.')
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new ActionError(read.error)

    const since = new Date(Date.now() - HOUR)
    const [samePhone, all] = await Promise.all([
      bookingRepository.countSince(since, person.phone),
      bookingRepository.countSince(since),
    ])
    if (samePhone >= PER_PHONE || all >= PER_SITE)
      throw new ActionError('지금은 신청을 더 받을 수 없어요. 전화로 문의해 주세요.')

    // 위에서 비었는지 본 것은 안내를 위해서다. 겹침은 여기서 표의 기본 키가 막는다.
    const [from, to] = occupiedSpan(start, minutes, rooftop.booking)
    const id = await bookingRepository.create('time', {
      ...person,
      code: bookingCode(),
      resourceId: spaceId,
      startsAt: momentOf(day, start),
      endsAt: momentOf(day, start + minutes),
      beforeMinutes: start - from,
      afterMinutes: to - (start + minutes),
      people,
      answers: JSON.stringify(read.answers),
      lines: JSON.stringify(price.lines),
      total: price.total,
    })
    if (!id) throw new ActionError('방금 다른 분이 같은 시간을 예약했어요. 다른 시각을 골라 주세요.')
    return presentBooking((await bookingRepository.findById(id))!)
  })

export const create = createAction(_create)
