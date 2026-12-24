import { action } from '@comwit/state'
import { rooftop } from '../model'
import type { RooftopActions } from '../types'

export const loadActions = action<RooftopActions>(({ state }) => {
  class LoadActions {
    private model = state(rooftop)
    async refresh() {
      await this.model.view.refetch()
    }
  }
  return new LoadActions()
})
