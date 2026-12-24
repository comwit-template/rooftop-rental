import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { sampleData } from '../../../src/lib/sample-rooftop'
import Reserve from '../../../src/services/app/page/reserve'

const meta = {
  id: 'app-reserve',
  title: '사용자/예약',
  component: Reserve,
  parameters: { nextjs: { navigation: { pathname: '/reserve' } } },
} satisfies Meta<typeof Reserve>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  name: '시각 고르기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [first] = await canvas.findAllByRole('button', { name: /월 .*일.*가능/ })
    await expect(first).toBeEnabled()
  },
}
export const Picking: Story = {
  name: '해 질 녘 세 시간 고르기',
  parameters: { nextjs: { navigation: { pathname: '/reserve', query: { space: sampleData.spaces.at(-1)!.slug } } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole('button', { name: /가운데 와요/ }))
    await expect(await canvas.findByRole('group', { name: '이용 시간' })).toBeVisible()
  },
}
