'use client'

import type { Rooftop } from '@/lib/rooftop'
import { cn } from '@/lib/utils'
import { container, Photo, RuleRows, sectionTitle } from '@/services/app/_components'

/** 옥상에서 보내는 모습. 멀리서 찍어 하늘이 사람보다 크다. */
export function Scenes({ scenes }: { scenes: Rooftop['scenes'] }) {
  if (!scenes.length) return null
  return (
    <section aria-label="옥상에서 보내는 모습" className="pt-24 md:pt-44">
      <ul className={cn(container, 'grid gap-x-8 gap-y-12 md:grid-cols-12 md:gap-y-20 lg:gap-x-12')}>
        {scenes.map(({ name, text, image }, index) => (
          <li key={name} className={cn(['md:col-span-12', 'md:col-span-5 md:pt-20', 'md:col-span-7'][index % 3], 'max-md:-mx-5')}>
            <Photo image={image} alt="" sizes={index % 3 ? '(min-width: 768px) 58vw, 100vw' : '100vw'} className={cn('w-full', index % 3 ? 'aspect-[3/2]' : 'aspect-[3/2] md:aspect-[2/1]')} />
            <p className="mt-4 text-body text-pretty max-md:px-5"><span className="mr-3 font-medium">{name}</span><span className="text-soft-foreground">{text}</span></p>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** 예약하기 전에 보는 세 가지 기준 */
export function Before({ rules }: { rules: Rooftop['rules'] }) {
  return (
    <section className={cn(container, 'grid gap-6 pt-24 pb-24 md:grid-cols-12 md:pt-44 md:pb-44')}>
      <h2 className={cn(sectionTitle, 'md:col-span-5')}>예약하기 전에</h2>
      <RuleRows rules={rules} className="md:col-span-7" />
    </section>
  )
}
