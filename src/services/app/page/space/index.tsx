'use client'

import Link from 'next/link'
import { clock, lengthLabel } from '@/lib/booking'
import { openRange, won, workDays, type Rooftop, type Space } from '@/lib/rooftop'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { container, pageTitle, Photo, Rows, sectionTitle } from '@/services/app/_components'
import { useRooftop } from '@/services/app/state/rooftop'

export default function SpacePage() {
  const rooftop = useRooftop((state) => ({ view: state.view.suspend() }))
  if (!rooftop.view.data) return null
  const { rooftop: info, spaces } = rooftop.view.data
  return (
    <div className="pb-24 md:pb-40">
      {spaces.map((space, index) => <SpaceSection key={space.id} rooftop={info} space={space} first={index === 0} />)}
      {info.places.length ? (
        <section className={cn(container, 'pt-24 md:pt-40')}>
          <h2 className="sr-only">함께 쓰는 곳</h2>
          <ul className="grid gap-12 md:grid-cols-12 md:gap-8">
            {info.places.map(({ name, text, image }, index) => (
              <li key={name} className={index % 2 ? 'md:col-span-5 md:pt-40' : 'md:col-span-7'}>
                <Photo image={image} alt={name} sizes="(min-width: 768px) 58vw, 100vw" className="aspect-[3/2] w-full" />
                <p className="mt-4 text-title-md font-medium">{name}</p>
                <p className="mt-1 text-body text-pretty text-soft-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {info.safety.length ? (
        <section className={cn(container, 'grid gap-6 pt-24 md:grid-cols-12 md:pt-40')}>
          <h2 className={cn(sectionTitle, 'md:col-span-5')}>이용 전 안전 확인</h2>
          <Rows rows={info.safety} className="md:col-span-7" />
        </section>
      ) : null}
    </div>
  )
}

function SpaceSection({ rooftop, space, first }: { rooftop: Rooftop; space: Space; first: boolean }) {
  const range = openRange(rooftop)
  const Title = first ? 'h1' : 'h2'
  const rows = [
    ['시간당 대관료', `평일 ${won(space.price)}, 주말 ${won(space.weekendPrice)}`],
    ['최소 이용 시간', lengthLabel(space.minMinutes)],
    ['대관 인원', `${space.basePeople}명까지 기본, 최대 ${space.maxPeople}명`],
    ['운영 시간', `${workDays(rooftop, space.week)}, ${clock(range.from)} – ${clock(range.to)}`],
    ...space.specs.map(({ name, value }) => [name, value]),
    ...(space.included.length ? [['기본 제공', space.included.join(', ')]] : []),
  ]
  return (
    <section id={space.slug} aria-label={space.name} className={cn('scroll-mt-20', first ? '' : 'pt-24 md:pt-40')}>
      <Photo image={space.image} alt={`${space.name}, ${space.line}`} eager={first} sizes="100vw" className="aspect-[4/5] max-h-[80svh] w-full md:aspect-[2/1]" />
      <div className={cn(container, 'grid gap-10 pt-9 md:grid-cols-12 md:pt-16')}>
        <div className="md:col-span-6">
          <Title className={pageTitle}>{space.line}</Title>
          <p className="mt-5 max-w-lg text-body text-pretty text-soft-foreground">{space.text}</p>
          <Button asChild className="mt-7 h-13 px-8 text-body font-medium"><Link href={`/reserve?space=${space.slug}`}>{space.name} 대관 시간 선택</Link></Button>
        </div>
        <dl className="self-start border-t border-foreground md:col-span-6">
          {rows.map(([name, value]) => (
            <div key={name} className="flex justify-between gap-6 border-b border-border py-3.5 text-body">
              <dt className="shrink-0 text-muted-foreground">{name}</dt>
              <dd className="text-right text-pretty tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
