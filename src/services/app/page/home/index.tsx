'use client'

import { useState } from 'react'
import type { Day } from '@/lib/booking'
import { freeEvening, rentDays } from '@/lib/rooftop'
import { useRents } from '@/services/app/_components'
import { useRooftop } from '@/services/app/state/rooftop'
import { Evening } from './evening'
import { Hero } from './hero'
import { LastSky } from './last-sky'
import { People } from './people'
import { Place } from './place'
import { Before, Scenes } from './scenes'
import { Week } from './week'

/** 해가 지는 하늘로 시작해 불을 켠 옥상으로 끝난다. 첫 화면에서 바꾼 날짜를 아래의 시각도 따른다. */
export default function Home() {
  const rooftop = useRooftop((state) => ({ view: state.view.suspend() }))
  const { calendar } = useRents()
  const [picked, setPicked] = useState<Day | null>(null)
  if (!rooftop.view.data) return null
  const { rooftop: info, spaces } = rooftop.view.data
  if (!spaces.length) return null
  const days = calendar ? rentDays(info, spaces, calendar) : null
  // 해 질 녘이 비어 있는 가장 가까운 날로 연다. 보통 오늘이고, 오늘 해가 이미 졌거나 찼으면 그다음 날이다.
  const day = picked ?? days?.find(({ evening }) => evening)?.day ?? calendar?.now.day ?? null
  const evening = day && calendar ? freeEvening(info, spaces[0], calendar, day) : null
  return (
    <>
      <Hero rooftop={info} space={spaces[0]} days={days} free={evening} day={day} onChange={setPicked} />
      <People space={spaces[0]} day={day} evening={evening} />
      <Week rooftop={info} days={days} />
      <Evening rooftop={info} space={spaces[0]} day={day} />
      <Place rooftop={info} space={spaces[0]} />
      <Scenes scenes={info.scenes} />
      <Before rules={info.rules} />
      <LastSky rooftop={info} />
    </>
  )
}
