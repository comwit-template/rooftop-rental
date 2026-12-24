'use client'

import { Button } from '@/lib/components/ui/button'
import type { Space } from '@/lib/rooftop'
import { cn } from '@/lib/utils'

/** 공간 고르기. 고른 이름에만 줄을 긋는다. */
export function SpaceTabs({ spaces, value, onChange, className }: { spaces: Space[]; value: string; onChange(space: Space): void; className?: string }) {
  if (spaces.length < 2) return null
  return (
    <div role="radiogroup" aria-label="공간" className={cn('flex gap-7', className)}>
      {spaces.map((space) => {
        const on = space.id === value
        return (
          <Button key={space.id} type="button" variant="plain" size="none" role="radio" aria-checked={on} onClick={() => onChange(space)} className={cn('h-11 border-b text-title-md', on ? 'border-current font-medium' : 'border-transparent font-normal opacity-55 hover:opacity-100')}>
            {space.name}
          </Button>
        )
      })}
    </div>
  )
}
