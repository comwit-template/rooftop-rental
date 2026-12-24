import { fn } from 'storybook/test'
import type { AdminSpaceAPI } from '../../../src/services/admin/api/space'
import { data } from './admin-data'

export const adminSpace = {
  findAll: fn<AdminSpaceAPI['findAll']>(async () => structuredClone(data.spaces)),
  save: fn<AdminSpaceAPI['save']>(async (id, space) => {
    if (id) data.spaces = data.spaces.map((item) => (item.id === id ? { ...space, id } : item))
    else data.spaces.push({ ...space, id: `space-${data.spaces.length}` })
  }),
  reorder: fn<AdminSpaceAPI['reorder']>(async (ids) => {
    data.spaces.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  }),
} satisfies AdminSpaceAPI
