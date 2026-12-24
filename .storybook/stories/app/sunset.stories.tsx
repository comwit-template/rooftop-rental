import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import SunsetPage from '../../../src/services/app/page/sunset'

const meta = {
  id: 'app-sunset',
  title: '사용자/해 지는 시간',
  component: SunsetPage,
  parameters: { nextjs: { navigation: { pathname: '/sunset' } } },
} satisfies Meta<typeof SunsetPage>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
