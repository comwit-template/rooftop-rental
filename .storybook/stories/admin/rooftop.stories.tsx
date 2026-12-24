import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminRooftop from '../../../src/services/admin/page/rooftop'

const meta = {
  id: 'admin-rooftop',
  title: '어드민/루프탑 정보',
  component: AdminRooftop,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.rooftop } } },
} satisfies Meta<typeof AdminRooftop>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
