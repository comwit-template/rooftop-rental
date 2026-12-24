import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminSpaces from '../../../src/services/admin/page/spaces'

const meta = {
  id: 'admin-spaces',
  title: '어드민/공간과 요금',
  component: AdminSpaces,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.spaces } } },
} satisfies Meta<typeof AdminSpaces>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Editing: Story = {
  name: '고치기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [first] = await canvas.findAllByRole('button', { name: / 고치기$/ })
    await userEvent.click(first)
    await expect(await within(document.body).findByRole('dialog')).toBeVisible()
  },
}
