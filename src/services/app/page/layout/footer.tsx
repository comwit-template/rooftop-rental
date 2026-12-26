'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Rooftop } from '@/lib/rooftop'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

/** 해가 다 진 뒤의 남색으로 끝난다. */
export function Footer({ rooftop }: { rooftop: Rooftop }) {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  const { contact, location } = rooftop
  const facts = [contact.owner && `대표 ${contact.owner}`, contact.businessNumber && `사업자등록번호 ${contact.businessNumber}`].filter(Boolean)
  return (
    <footer className="mt-auto bg-night text-white">
      <div className={cn(container, 'pt-14 pb-10 md:pt-24 md:pb-14')}>
        <p className="numeral text-[3.5rem] leading-none lowercase md:text-[8rem]">{rooftop.name}</p>
        <div className="mt-10 grid gap-8 md:mt-16 md:grid-cols-[1fr_auto]">
          <address className="space-y-1.5 text-label text-white/75 not-italic">
            <p>{rooftop.koreanName} · {location.address}</p>
            <p className="flex flex-wrap gap-x-4">
              <a href={`tel:${contact.phone}`} className="tabular-nums underline-offset-4 hover:underline">{contact.phone}</a>
              {contact.email ? <span>{contact.email}</span> : null}
            </p>
            {facts.length ? <p>{facts.join(' · ')}</p> : null}
          </address>
          <nav aria-label="아래 메뉴">
            <ul className="grid grid-cols-3 gap-x-8 text-label sm:flex">
              {[...menu, { href: '/booking', label: '예약 확인' }].map(({ href, label }) => (
                <li key={href}><Link href={href} className="flex min-h-11 items-center underline-offset-4 hover:underline md:min-h-6">{label}</Link></li>
              ))}
            </ul>
          </nav>
          {sampleSite ? <p className="text-caption text-white/65 md:col-span-2">예약 신청 내역은 이 브라우저에만 남습니다. 실제 접수나 결제는 없습니다.</p> : null}
        </div>
      </div>
    </footer>
  )
}
