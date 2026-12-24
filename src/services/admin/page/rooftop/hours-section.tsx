'use client'

import type { Rooftop } from '@/lib/rooftop'
import { AdminSection, NumberInput, RowsEditor, TextInput, WeekEditor } from '@/services/admin/_components'

type Hours = Rooftop['hours']

/** 루프탑이 여는 시간과 쉬는 날. 공간의 시간은 이 안에서만 열린다. */
export function HoursSection({ hours, onChange }: { hours: Hours; onChange(change: Partial<Hours>): void }) {
  return (
    <AdminSection title="여는 시간과 쉬는 날" description="여기서 닫은 시간은 모든 공간의 예약이 함께 닫혀요. 닫는 시각은 밤 12시까지 고를 수 있고, 자정을 넘기는 예약은 받지 않아요.">
      <WeekEditor week={hours.week} onChange={(week) => onChange({ week })} />
      <div>
        <p className="mb-1 text-label font-semibold">쉬는 날</p>
        <p className="mb-4 text-body-sm text-muted-foreground">해마다 쉬는 날은 12-25, 그해만 쉬는 날은 2027-02-08처럼 적어 주세요.</p>
        <RowsEditor rows={hours.closures} noun="쉬는 날" blank={() => ({ day: '', name: '' })} onChange={(closures) => onChange({ closures })}>
          {(row, change) => (
            <>
              <TextInput label="날짜" value={row.day} placeholder="12-25" onChange={(day) => change({ day: day.trim() })} />
              <TextInput label="까닭" value={row.name} onChange={(name) => change({ name })} />
            </>
          )}
        </RowsEditor>
      </div>
    </AdminSection>
  )
}

export function BookingSection({ booking, onChange }: { booking: Rooftop['booking']; onChange(change: Partial<Rooftop['booking']>): void }) {
  return (
    <AdminSection title="예약 받기" description="앞뒤 예약 사이는 준비와 정리 시간을 더한 만큼 비워요. 이미 받은 예약은 받을 때의 시간을 그대로 지켜요.">
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberInput label="준비 시간" unit="분" value={booking.before} helperText="시작하기 전에 비워요." onChange={(before) => onChange({ before })} />
        <NumberInput label="정리 시간" unit="분" value={booking.after} helperText="끝난 뒤에 비워요." onChange={(after) => onChange({ after })} />
        <NumberInput label="시작 시각 간격" unit="분" value={booking.step} helperText="60이면 13:00, 14:00으로 보여요. 해 질 녘에 맞춘 시작은 이 간격과 상관없이 받아요." onChange={(step) => onChange({ step })} />
        <NumberInput label="이용 시간 단위" unit="분" value={booking.unit} helperText="60이면 한 시간씩 늘려요." onChange={(unit) => onChange({ unit })} />
        <NumberInput label="적어도 몇 분 뒤부터" unit="분" value={booking.lead} helperText="180이면 지금부터 세 시간 뒤부터 받아요." onChange={(lead) => onChange({ lead })} />
        <NumberInput label="몇 달 뒤까지" unit="달" value={booking.months} onChange={(months) => onChange({ months })} />
      </div>
    </AdminSection>
  )
}
