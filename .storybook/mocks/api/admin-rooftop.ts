import { fn } from 'storybook/test'
import type { AdminRooftopAPI } from '../../../src/services/admin/api/rooftop'
import { data } from './admin-data'

export const adminRooftop = {
  find: fn<AdminRooftopAPI['find']>(async () => structuredClone(data.rooftop)),
  save: fn<AdminRooftopAPI['save']>(async (content) => {
    data.rooftop = structuredClone(content)
  }),
} satisfies AdminRooftopAPI
