'use client'

import { useEffect, useState } from 'react'
import { addDays, type Day } from '@/lib/booking'
import { skyOn, type Sky } from '@/lib/rooftop'
import { cn } from '@/lib/utils'

/**
 * 그날의 하늘. 같은 자리에서 찍은 사진을 겹쳐 두고 날짜가 바뀌면 천천히 넘긴다. 난간과 식탁은 그대로 있고 하늘만 바뀐다.
 * 넓은 화면은 16:9, 휴대폰은 9:16 사진을 쓴다. 아래를 맞추므로 화면이 낮으면 하늘 위쪽만 잘린다.
 * 날짜를 알기 전(서버가 그린 첫 HTML)에는 첫 번째 하늘을 보여 준다.
 */
export function SkyStage({ skies, day, alt, eager, className }: { skies: Sky[]; day: Day | null; alt: string; eager?: boolean; className?: string }) {
  const now = day ? skyOn(skies, day) : skies[0]
  // 본 하늘은 남겨 두고, 다음 날의 하늘은 미리 받는다.
  const [kept, setKept] = useState<string[]>([skies[0].id])
  useEffect(() => {
    if (!day) return
    const ids = [now.id, skyOn(skies, addDays(day, 1)).id]
    setKept((before) => (ids.every((id) => before.includes(id)) ? before : [...new Set([...before, ...ids])]))
  }, [skies, day, now.id])
  return (
    <div role="img" aria-label={alt} className={cn('overflow-hidden bg-rose', className)}>
      {skies.map((sky) =>
        sky.id === now.id || kept.includes(sky.id) ? (
          <picture key={sky.id}>
            <source media="(min-width: 768px)" srcSet={sky.image.url} width={sky.image.width} height={sky.image.height} />
            <img
              src={sky.mobileImage.url}
              width={sky.mobileImage.width}
              height={sky.mobileImage.height}
              alt=""
              loading={eager ? 'eager' : 'lazy'}
              fetchPriority={eager && sky.id === now.id ? 'high' : undefined}
              className={cn('absolute inset-0 size-full object-cover object-bottom transition-opacity duration-1000', sky.id === now.id ? 'opacity-100' : 'opacity-0')}
            />
          </picture>
        ) : null,
      )}
    </div>
  )
}
