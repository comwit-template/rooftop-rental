import type { QuestionInput, Rooftop } from '@/lib/rooftop'

/** 새로 더한 질문은 id 가 null 이다. */
export type EditedQuestion = QuestionInput & { id: string | null }
export type RooftopContent = { rooftop: Rooftop; questions: EditedQuestion[] }

export interface AdminRooftopAPI {
  find: () => Promise<RooftopContent>
  save: (content: RooftopContent) => Promise<void>
}
