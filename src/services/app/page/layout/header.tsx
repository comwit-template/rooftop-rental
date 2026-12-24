'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Rooftop } from '@/lib/rooftop'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

const link = cn('flex min-h-11 items-center text-label underline-offset-8 hover:underline', focusRing)

/** 홈에서는 하늘 위에 메뉴만 얹는다. 이름은 지평선 위에 있다. 다른 화면에서는 이름이 가운데에 선다. */
export function Header({ rooftop }: { rooftop: Rooftop }) {
  const pathname = usePathname()
  const home = pathname === '/'
  const current = (href: string) => ({ 'aria-current': pathname === href ? ('page' as const) : undefined, className: cn(link, pathname === href && 'underline decoration-1') })
  return (
    <header className={cn('z-sticky', home ? 'absolute inset-x-0 top-0 text-white group-has-data-[bright=true]/shell:text-foreground' : 'sticky top-0 bg-background')}>
      <div className={cn(container, 'grid h-15 grid-cols-[1fr_auto] items-center gap-6 md:h-20 md:grid-cols-[1fr_auto_1fr]')}>
        <nav aria-label="주요 메뉴" className="max-md:hidden">
          <ul className="flex gap-6 lg:gap-8">
            {menu.map(({ href, label }) => <li key={href} className="whitespace-nowrap"><Link href={href} {...current(href)}>{label}</Link></li>)}
          </ul>
        </nav>
        {home ? <span /> : (
          <Link href="/" aria-label={`${rooftop.name} ${rooftop.koreanName} 첫 화면`} className={cn('numeral flex min-h-11 items-center justify-self-start text-[1.5rem] leading-none font-[300] lowercase md:text-[1.75rem]', focusRing)}>{rooftop.name}</Link>
        )}
        <div className="flex items-center justify-end gap-6 whitespace-nowrap">
          <Link href="/booking" {...current('/booking')}>예약 확인</Link>
          <Link href="/reserve" className={cn('hidden h-11 items-center rounded-pill px-6 text-label font-medium transition-colors md:flex', home ? 'bg-white text-[#1e2443] hover:bg-white/85' : 'bg-primary text-primary-foreground hover:bg-primary-strong', focusRing)}>예약</Link>
        </div>
      </div>
    </header>
  )
}
