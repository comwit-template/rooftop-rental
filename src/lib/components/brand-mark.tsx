import { siteConfig } from '@/lib/seo/site-config'
import { cn } from '@/lib/utils/cn'

/** 로고 글자. 그림 로고는 없다. 루프탑 정보를 읽지 않는 관리자와 없는 화면에서 쓴다. */
export function BrandMark({ className }: { className?: string }) {
  return <span className={cn('numeral leading-none font-[300] lowercase', className)}>{siteConfig.wordmark}</span>
}
