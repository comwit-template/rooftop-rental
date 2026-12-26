'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { phoneSchema, readAnswers, type RooftopView } from '@/lib/rooftop'
import { cn } from '@/lib/utils'
import { container, useRents } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { useRooftop } from '@/services/app/state/rooftop'
import { ConfirmStep } from './confirm-step'
import { GearStep } from './gear-step'
import { NextBar } from './next-bar'
import { emptyPerson, PersonStep, type Person, type PersonErrors } from './person-step'
import { Steps } from './steps'
import { Summary } from './summary'
import { TimeStep } from './time-step'
import { STEPS, useDraft } from './use-draft'

export default function Reserve() {
  const rooftop = useRooftop((state) => ({ view: state.view.suspend() }))
  return rooftop.view.data?.spaces.length ? <ReserveSteps view={rooftop.view.data as RooftopView} /> : null
}

/** 시각 → 빌리는 것 → 예약자 → 확인. 고른 것은 주소에, 예약자 정보는 이 화면에만 둔다. */
function ReserveSteps({ view }: { view: RooftopView }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const router = useRouter()
  const { calendar, failed } = useRents()
  const draft = useDraft(view, calendar)
  const [person, setPerson] = useState<Person>(emptyPerson)
  const [errors, setErrors] = useState<PersonErrors>({})
  const { space, day, start, minutes, people, gear, price, step, go } = draft

  function checkPerson(): boolean {
    const phone = phoneSchema.safeParse(person.phone)
    const read = readAnswers(view.questions, person.answers)
    const found: PersonErrors = {
      name: person.name.trim() ? undefined : '이름을 적어 주세요.',
      phone: phone.success ? undefined : '전화번호를 확인해 주세요.',
      answers: 'error' in read ? read.error : undefined,
      agreed: person.agreed ? undefined : '동의해야 다음 단계로 넘어갈 수 있습니다.',
    }
    setErrors(found)
    const first = (['name', 'phone', 'answers', 'agreed'] as const).find((key) => found[key])
    if (first) document.getElementById(`person-${first}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    return !first
  }

  async function next() {
    if (step === 'person' && !checkPerson()) return
    if (step !== 'confirm') return go({ day, step: STEPS[STEPS.indexOf(step) + 1] }, 'push')
    if (!day || start === null) return
    // 새로 고치면 예약자 정보만 비므로 그 단계로 돌려보낸다.
    if (!person.agreed || !checkPerson()) return go({ step: 'person' }, 'push')
    const sent = await booking.actions.request({ ...person, spaceId: space.id, day, start, minutes, people, gear, total: price.total, agreed: true })
    if (sent) router.push('/booking')
  }

  const bar = { step, ready: start !== null, busy: booking.busy, draft, onNext: next }
  return (
    <div className={cn(container, 'pt-3 pb-36 md:pt-6 lg:pb-28')}>
      <Steps draft={draft} />
      <div className="mt-5 grid gap-10 md:mt-8 lg:grid-cols-[1fr_20rem] lg:gap-14 xl:gap-20">
        <div className="min-w-0">
          {failed ? <p role="alert" className="mb-5 text-body text-destructive">{failed}</p> : null}
          {step === 'time' ? <TimeStep rooftop={view.rooftop} spaces={view.spaces} draft={draft} /> : null}
          {step === 'gear' ? <GearStep gear={view.rooftop.gear} draft={draft} /> : null}
          {step === 'person' ? (
            <PersonStep
              person={person}
              questions={view.questions}
              errors={errors}
              onChange={(change) => {
                setErrors({})
                setPerson((now) => ({ ...now, ...change }))
              }}
            />
          ) : null}
          {step === 'confirm' ? <ConfirmStep rooftop={view.rooftop} draft={draft} person={person} questions={view.questions} /> : null}
        </div>
        <Summary {...bar} />
      </div>
      <NextBar {...bar} />
    </div>
  )
}
