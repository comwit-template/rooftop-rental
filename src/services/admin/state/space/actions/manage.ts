import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import type { SpaceInput } from '@/lib/rooftop'
import { adminSpace } from '@/services/admin/api/space'
import { toastError } from '../../reason'
import { space } from '../model'
import type { AdminSpaceActions } from '../types'

export const manageActions = action<AdminSpaceActions>(({ state }) => {
  class ManageActions {
    private model = state(space)

    async save(id: string | null, input: SpaceInput) {
      if (this.model.busy) return false
      this.model.busy = true
      try {
        await adminSpace.save(id, input)
        await this.model.spaces.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
        return true
      } catch (error) {
        toastError(error)
        return false
      } finally {
        this.model.busy = false
      }
    }

    async reorder(ids: string[]) {
      try {
        await adminSpace.reorder(ids)
      } catch (error) {
        toastError(error)
      }
      await this.model.spaces.refetch()
    }
  }
  return new ManageActions()
})
