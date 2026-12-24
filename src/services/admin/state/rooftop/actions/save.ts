import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { adminRooftop, type RooftopContent } from '@/services/admin/api/rooftop'
import { toastError } from '../../reason'
import { rooftop } from '../model'
import type { AdminRooftopActions } from '../types'

export const saveActions = action<AdminRooftopActions>(({ state }) => {
  class SaveActions {
    private model = state(rooftop)

    async save(content: RooftopContent) {
      if (this.model.busy) return
      this.model.busy = true
      try {
        await adminRooftop.save(content)
        await this.model.content.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
      } catch (error) {
        toastError(error)
      } finally {
        this.model.busy = false
      }
    }
  }
  return new SaveActions()
})
