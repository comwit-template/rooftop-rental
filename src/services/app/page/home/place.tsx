'use client'

import Link from 'next/link'
import type { Rooftop, Space } from '@/lib/rooftop'
import { cn } from '@/lib/utils'
import { container, pageTitle, Photo, textLink } from '@/services/app/_components'

/** 옥상을 크게, 비 오는 날의 실내를 그 아래 모서리에 작게 겹친다. */
export function Place({ rooftop, space }: { rooftop: Rooftop; space: Space }) {
  const [indoor] = rooftop.places
  return (
    <section className="pt-24 md:pt-44">
      <Photo image={space.image} alt={`${space.name}, ${space.line}`} sizes="100vw" className="aspect-[4/5] w-full md:aspect-[21/10]" />
      <div className={cn(container, 'grid gap-10 md:grid-cols-12')}>
        <div className="pt-8 md:col-span-6 md:pt-14">
          <h2 className={pageTitle}>{space.line}</h2>
          <p className="mt-5 max-w-lg text-body text-pretty text-soft-foreground">{space.text}</p>
          <Link href="/space" className={cn(textLink, 'mt-5')}>공간 자세히 보기</Link>
        </div>
        {indoor ? (
          <figure className="relative max-md:pl-14 md:col-span-5 md:col-start-8 md:-mt-28">
            <Photo image={indoor.image} alt={indoor.name} sizes="(min-width: 768px) 42vw, 85vw" className="aspect-[3/2] w-full" />
            <figcaption className="mt-4 text-body"><span className="mr-3 font-medium">{indoor.name}</span><span className="text-soft-foreground">{indoor.text}</span></figcaption>
          </figure>
        ) : null}
      </div>
    </section>
  )
}
