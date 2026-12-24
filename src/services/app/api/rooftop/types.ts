import type { RooftopView } from '@/lib/rooftop'

export interface RooftopAPI {
  /** 루프탑 정보, 공간, 예약할 때 묻는 것. 모든 손님 화면이 함께 쓴다. */
  find: () => Promise<RooftopView>
}
