'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckIcon, CopyIcon, ExternalLinkIcon, PhoneIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { toast } from '@/lib/components/ui/toast'
import { cn } from '@/lib/utils'
import { container, HoursTable, pageTitle, Photo, Rows, sectionTitle } from '@/services/app/_components'
import { useRooftop } from '@/services/app/state/rooftop'

export default function Location() {
  const rooftop = useRooftop((state) => ({ view: state.view.suspend() }))
  if (!rooftop.view.data) return null
  const { location, contact, koreanName, hours } = rooftop.view.data.rooftop
  return (
    <div className={cn(container, 'pt-8 pb-24 md:pt-14 md:pb-36')}>
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <h1 className="text-label font-medium text-muted-foreground">오시는 길</h1>
          <p className={cn(pageTitle, 'mt-3')}>{location.address}</p>
          <p className="mt-7 flex flex-wrap gap-2">
            <CopyButton text={location.address} />
            {location.mapUrl ? (
              <Button asChild variant="outline" className="h-12 px-5"><Link href={location.mapUrl} prefetch={false} target="_blank" rel="noreferrer"><ExternalLinkIcon /> 지도에서 열기</Link></Button>
            ) : null}
            <Button asChild variant="outline" className="h-12 px-5"><a href={`tel:${contact.phone}`}><PhoneIcon /> {contact.phone}</a></Button>
          </p>
          <Rows rows={location.guides} className="mt-10" />
        </div>
        <Photo image={location.image} alt={`${koreanName}로 올라오는 계단`} eager sizes="(min-width: 1024px) 58vw, 100vw" className="-mx-5 aspect-[3/2] w-[calc(100%+2.5rem)] max-w-none max-lg:order-first sm:mx-0 sm:w-full lg:col-span-7" />
      </div>
      <div className="grid gap-14 pt-20 md:grid-cols-12 md:gap-10 md:pt-32">
        <section className="md:col-span-5">
          <h2 className={sectionTitle}>운영 시간</h2>
          <HoursTable hours={hours} className="mt-5" />
        </section>
      </div>
    </div>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      type="button"
      className="h-12 px-5"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => toast.error('주소를 복사하지 못했습니다. 주소를 길게 눌러 주세요.'),
        )
      }
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      {copied ? '주소 복사 완료' : '주소 복사'}
    </Button>
  )
}
