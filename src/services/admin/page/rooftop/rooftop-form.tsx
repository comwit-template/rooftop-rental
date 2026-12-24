'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import { rooftopSchema, questionsSchema, type Rooftop } from '@/lib/rooftop'
import { AdminSection, ImageField, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'
import type { RooftopContent, EditedQuestion } from '@/services/admin/state/rooftop'
import { DegreeInput, sunsetNote } from './degree-input'
import { GearSection } from './gear-section'
import { BookingSection, HoursSection } from './hours-section'
import { SkySection } from './sky-section'

/** 어느 묶음이 잘못됐는지 사람이 읽는 이름으로 알려 준다. */
const PLACES: Record<string, string> = {
  name: '첫 화면', koreanName: '첫 화면', hero: '첫 화면', skyNote: '하늘 사진', skies: '하늘 사진', evening: '세 시간의 차례', gear: '함께 빌리는 것', scenes: '옥상에서 보내는 모습', places: '함께 쓰는 곳', night: '첫 화면',
  rules: '예약하기 전에', safety: '안전',
  priceNote: '요금과 취소', refunds: '요금과 취소', hours: '여는 시간과 쉬는 날', booking: '예약 받기', guides: '쓰시는 날', location: '오시는 길', contact: '연락처',
}
const EVENING = { before: '시작할 때', sunset: '해가 질 때', dark: '어두워진 뒤' } as const
const KINDS = { choice: '고르기', text: '적기' } as const
const filled = (list: string[]) => list.map((line) => line.trim()).filter(Boolean)

export function RooftopForm({ initial, busy, onSave }: { initial: RooftopContent; busy: boolean; onSave(content: RooftopContent): Promise<void> }) {
  const [rooftop, setRooftop] = useState(initial.rooftop)
  const [questions, setQuestions] = useState<EditedQuestion[]>(initial.questions)
  const [error, setError] = useState<string | null>(null)
  const put = (change: Partial<Rooftop>) => {
    setError(null)
    setRooftop((now) => ({ ...now, ...change }))
  }
  /** 묶음 하나의 일부만 바꾼다. */
  const set = <K extends 'hero' | 'evening' | 'rules' | 'hours' | 'booking' | 'location' | 'contact'>(key: K, change: Partial<Rooftop[K]>) => {
    setError(null)
    setRooftop((now) => ({ ...now, [key]: { ...now[key], ...change } }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const parsed = rooftopSchema.safeParse(rooftop)
    if (!parsed.success) {
      const [issue] = parsed.error.issues
      return setError(`${PLACES[String(issue.path[0])] ?? ''}: ${issue.message}`)
    }
    const asked = questionsSchema.safeParse(questions.map((question) => ({ ...question, options: question.kind === 'choice' ? filled(question.options) : [] })))
    if (!asked.success) return setError(`예약할 때 묻는 것: ${asked.error.issues[0].message}`)
    setError(null)
    await onSave({ rooftop: parsed.data, questions: asked.data })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <AdminSection title="첫 화면" description="해 지는 시각은 오시는 길의 위도와 경도로 계산해요.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="영어 이름" value={rooftop.name} helperText="지평선 위에 놓는 로고 글자예요. 작은 글자로 보여요." onChange={(name) => put({ name })} />
          <TextInput label="한글 이름" value={rooftop.koreanName} onChange={(koreanName) => put({ koreanName })} />
          <TextInput label="첫 화면 글" value={rooftop.hero.title} onChange={(title) => set('hero', { title })} />
          <TextInput label="맨 아래 글" value={rooftop.hero.text} helperText="홈 마지막 밤 사진 위에 놓여요." onChange={(text) => set('hero', { text })} />
          <div className="sm:col-span-2"><ImageField label="맨 아래 밤 사진 (가로 16:9)" image={rooftop.night} onChange={(night) => night && put({ night })} /></div>
        </div>
      </AdminSection>
      <SkySection skies={rooftop.skies} note={rooftop.skyNote} onChange={put} />
      <AdminSection title="예약하기 전에" description="날짜를 고르기 전에 손님이 먼저 보는 기준이에요. 정한 대로 적어 주세요.">
        <TextInput label="비가 오면" multiline value={rooftop.rules.rain} helperText="언제까지 정하는지, 실내로 옮기는지, 돈을 돌려주는지 적어 주세요." onChange={(rain) => set('rules', { rain })} />
        <TextInput label="소리" multiline value={rooftop.rules.sound} helperText="스피커를 끄거나 줄이는 시각을 적어 주세요." onChange={(sound) => set('rules', { sound })} />
        <TextInput label="초와 난로" multiline value={rooftop.rules.fire} helperText="쓸 수 있는 불과 쓸 수 없는 불을 적어 주세요." onChange={(fire) => set('rules', { fire })} />
      </AdminSection>
      <AdminSection title="안전" description="난간, 정원, 바람, 비상구처럼 직접 확인한 것만 적어 주세요."><Guides rows={rooftop.safety} noun="안내" onChange={(safety) => put({ safety })} /></AdminSection>

      <HoursSection hours={rooftop.hours} onChange={(change) => set('hours', change)} />
      <BookingSection booking={rooftop.booking} onChange={(change) => set('booking', change)} />
      <GearSection rooftop={rooftop} onChange={(gear) => put({ gear })} />

      <AdminSection title="요금과 취소" description="시간당 요금은 공간과 요금에서 정해요.">
        <TextInput label="요금 안내" value={rooftop.priceNote} placeholder="부가세를 넣은 값이에요." onChange={(priceNote) => put({ priceNote })} />
        <RowsEditor rows={rooftop.refunds} noun="취소 기준" blank={() => ({ when: '', back: '' })} onChange={(refunds) => put({ refunds })}>
          {(row, change) => (
            <>
              <TextInput label="취소하는 때" value={row.when} placeholder="이용 7일 전까지" onChange={(when) => change({ when })} />
              <TextInput label="돌려주는 돈" value={row.back} placeholder="전액" onChange={(back) => change({ back })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="예약할 때 묻는 것" description="이름과 전화번호, 하고 싶은 말은 늘 물어요.">
        <RowsEditor rows={questions} noun="질문" blank={() => ({ id: null, label: '', kind: 'choice' as const, options: ['', ''], required: false })} onChange={setQuestions}>
          {(question, change) => (
            <>
              <TextInput label="질문" value={question.label} onChange={(label) => change({ label })} />
              <PickChips label="답하는 방법" options={Object.values(KINDS)} value={KINDS[question.kind]} onChange={(label) => change({ kind: label === KINDS.choice ? 'choice' : 'text' })} />
              {question.kind === 'choice' ? <TextInput label="고를 것" multiline helperText="한 줄에 하나씩 적어 주세요." value={question.options.join('\n')} onChange={(value) => change({ options: value.split('\n') })} /> : null}
              <Label className="flex min-h-11 items-center gap-2.5 self-end text-label"><Checkbox checked={question.required} onCheckedChange={(required) => change({ required: required === true })} /> 꼭 답해야 해요</Label>
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="세 시간의 차례" description="홈에서 시각과 함께 보여요. 시각은 날짜로 계산해 붙여요.">
        {(['before', 'sunset', 'dark'] as const).map((key) => (
          <div key={key} className="grid gap-4 border-b border-border pb-6 last:border-0 sm:grid-cols-2">
            <TextInput label={EVENING[key]} value={rooftop.evening[key].title} onChange={(title) => set('evening', { [key]: { ...rooftop.evening[key], title } })} />
            <TextInput label="글" value={rooftop.evening[key].text} onChange={(text) => set('evening', { [key]: { ...rooftop.evening[key], text } })} />
            <ImageField label="사진 (세로 4:5)" image={rooftop.evening[key].image} onChange={(image) => image && set('evening', { [key]: { ...rooftop.evening[key], image } })} />
          </div>
        ))}
      </AdminSection>
      <AdminSection title="옥상에서 보내는 모습"><Pictures rows={rooftop.scenes} noun="장면" blank={rooftop.location.image} onChange={(scenes) => put({ scenes })} /></AdminSection>
      <AdminSection title="함께 쓰는 곳"><Pictures rows={rooftop.places} noun="곳" blank={rooftop.location.image} onChange={(places) => put({ places })} /></AdminSection>
      <AdminSection title="쓰시는 날"><Guides rows={rooftop.guides} noun="안내" onChange={(guides) => put({ guides })} /></AdminSection>

      <AdminSection title="오시는 길">
        <TextInput label="주소" value={rooftop.location.address} onChange={(address) => set('location', { address })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <DegreeInput label="위도" value={rooftop.location.latitude} helperText="지도 앱에서 옥상을 길게 누르면 나와요. 37.5665처럼 적어 주세요." onChange={(latitude) => set('location', { latitude })} />
          <DegreeInput label="경도" value={rooftop.location.longitude} helperText="126.9780처럼 적어 주세요." onChange={(longitude) => set('location', { longitude })} />
        </div>
        <p className="text-body-sm text-muted-foreground">{sunsetNote(rooftop.location)}</p>
        <TextInput label="지도 주소" value={rooftop.location.mapUrl} placeholder="https://" helperText="네이버나 카카오 지도의 공유 주소를 넣으면 지도 단추가 생겨요." onChange={(mapUrl) => set('location', { mapUrl })} />
        <ImageField label="사진 (가로 3:2)" image={rooftop.location.image} onChange={(image) => image && set('location', { image })} />
        <Guides rows={rooftop.location.guides} noun="오는 방법" onChange={(guides) => set('location', { guides })} />
      </AdminSection>

      <AdminSection title="연락처와 사업자 정보">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="전화" value={rooftop.contact.phone} onChange={(phone) => set('contact', { phone })} />
          <TextInput label="이메일" value={rooftop.contact.email} onChange={(email) => set('contact', { email })} />
          <TextInput label="대표" value={rooftop.contact.owner} onChange={(owner) => set('contact', { owner })} />
          <TextInput label="사업자등록번호" value={rooftop.contact.businessNumber} onChange={(businessNumber) => set('contact', { businessNumber })} />
        </div>
      </AdminSection>

      <div className="sticky bottom-0 z-sticky -mx-5 border-t border-border bg-background px-5 py-4 sm:-mx-8 sm:px-8">
        {error ? <p role="alert" className="mb-3 text-label text-destructive">{error}</p> : null}
        <Button type="submit" disabled={busy} className="h-12 w-full sm:w-48">{busy ? '저장하는 중…' : '저장'}</Button>
      </div>
    </form>
  )
}

function Pictures({ rows, noun, blank, onChange }: { rows: Rooftop['scenes']; noun: string; blank: Rooftop['scenes'][number]['image']; onChange(rows: Rooftop['scenes']): void }) {
  return (
    <RowsEditor rows={rows} noun={noun} blank={() => ({ name: '', text: '', image: rows[0]?.image ?? blank })} onChange={onChange}>
      {(row, change) => (
        <>
          <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
          <TextInput label="글" value={row.text} onChange={(text) => change({ text })} />
          <ImageField label="사진 (가로 3:2)" image={row.image} onChange={(image) => image && change({ image })} />
        </>
      )}
    </RowsEditor>
  )
}

function Guides({ rows, noun, onChange }: { rows: Rooftop['guides']; noun: string; onChange(rows: Rooftop['guides']): void }) {
  return (
    <RowsEditor rows={rows} noun={noun} blank={() => ({ title: '', text: '' })} onChange={onChange}>
      {(row, change) => (
        <>
          <TextInput label="제목" value={row.title} onChange={(title) => change({ title })} />
          <TextInput label="내용" multiline value={row.text} onChange={(text) => change({ text })} />
        </>
      )}
    </RowsEditor>
  )
}
