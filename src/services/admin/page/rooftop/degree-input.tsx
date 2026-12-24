'use client'

import { useState } from 'react'
import { clock, dayLabel, kstToday } from '@/lib/booking'
import { sunsetAt, type Place } from '@/lib/rooftop'
import { TextInput } from '@/services/admin/_components'

/** 위도와 경도. 소수점을 찍는 중에도 글자가 사라지지 않게 적은 글자를 따로 둔다. 숫자가 아니면 저장할 때 알려 준다. */
export function DegreeInput({ label, value, helperText, onChange }: { label: string; value: number; helperText: string; onChange(value: number): void }) {
  const [text, setText] = useState(String(value))
  return (
    <TextInput
      label={label}
      value={text}
      helperText={helperText}
      onChange={(next) => {
        setText(next)
        onChange(next.trim() ? Number(next) : Number.NaN)
      }}
    />
  )
}

/** 적은 자리로 계산한 오늘의 시각. 잘못 적었는지 바로 견줘 볼 수 있다. */
export function sunsetNote(place: Place): string {
  const sunset = sunsetAt(kstToday(), place)
  return Number.isFinite(sunset) ? `이 자리에서 ${dayLabel(kstToday())}에 해 지는 시각은 ${clock(sunset)}이에요.` : '위도와 경도를 숫자로 적으면 오늘 해 지는 시각이 나와요.'
}
