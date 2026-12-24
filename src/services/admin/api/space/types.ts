import type { SpaceInput } from '@/lib/rooftop'

export type AdminSpace = SpaceInput & { id: string }

export interface AdminSpaceAPI {
  /** 숨긴 공간까지 모두, 보이는 차례대로 */
  findAll: () => Promise<AdminSpace[]>
  /** id 가 null 이면 새 공간을 맨 뒤에 만든다. */
  save: (id: string | null, space: SpaceInput) => Promise<void>
  /** 보이는 차례를 바꾼다. */
  reorder: (ids: string[]) => Promise<void>
}
