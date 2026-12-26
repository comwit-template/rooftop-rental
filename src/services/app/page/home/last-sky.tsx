'use client'

import Link from 'next/link'
import type { Rooftop } from '@/lib/rooftop'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { pageTitle } from '@/services/app/_components'

/** 첫 화면과 같은 자리, 해가 다 진 뒤. 아래의 남색으로 그대로 이어진다. */
export function LastSky({ rooftop }: { rooftop: Rooftop }) {
  const { night } = rooftop
  return (
    <section className="relative bg-night text-white">
      <img src={night.url} width={night.width} height={night.height} alt="불을 켠 밤의 옥상" loading="lazy" className="block h-[38rem] w-full object-cover object-bottom md:h-auto md:max-h-[56rem]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-night" />
      <div className="absolute inset-x-0 top-[16%] flex flex-col items-center px-6 text-center md:top-[18%]">
        <h2 className={pageTitle}>{rooftop.hero.text}</h2>
        <Link href="/reserve" className={cn('mt-7 flex h-13 items-center rounded-pill bg-white px-8 text-body font-medium text-night transition-colors hover:bg-white/85', focusRing)}>예약 달력 보기</Link>
      </div>
    </section>
  )
}
