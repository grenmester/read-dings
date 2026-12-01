import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { renderAt } from '../test/render'

vi.mock('../lib/png', () => ({
  renderPng: vi.fn(async () => new Blob(['png'], { type: 'image/png' })),
}))
const { renderPng } = await import('../lib/png')
const openSettings = () => userEvent.click(screen.getByRole('button', { name: /settings/ }))

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:x')
  URL.revokeObjectURL = vi.fn()
})
afterEach(() => vi.unstubAllGlobals())

test('the preview shows letters as glyphs and keeps other characters', async () => {
  renderAt('/convert')
  await userEvent.type(screen.getByLabelText('your message'), 'hi 2u!')
  const preview = screen.getByTestId('convert-preview')
  expect([...preview.querySelectorAll('[data-letter]')].map((el) => el.getAttribute('data-letter'))).toEqual(['H', 'I', 'U'])
  expect(preview).toHaveTextContent('2')
  expect(preview).toHaveTextContent('!')
})

test('download renders the laid-out lines to a PNG', async () => {
  renderAt('/convert')
  await userEvent.type(screen.getByLabelText('your message'), 'meet me at noon')
  await userEvent.click(screen.getByRole('button', { name: /download png/i }))
  expect(renderPng).toHaveBeenCalledWith(['MEET ME AT NOON'], { bg: '#ffffff', fg: '#111111', scale: 2 })
  expect(await screen.findByText('downloaded')).toBeInTheDocument()
})

test('copy is hidden where images cannot be copied', () => {
  vi.stubGlobal('ClipboardItem', undefined)
  renderAt('/convert')
  expect(screen.queryByRole('button', { name: /copy image/i })).not.toBeInTheDocument()
})

test('copy writes the image to the clipboard where supported', async () => {
  const write = vi.fn(async () => {})
  vi.stubGlobal(
    'ClipboardItem',
    class {
      items: Record<string, unknown>
      constructor(items: Record<string, unknown>) {
        this.items = items
      }
    },
  )
  Object.defineProperty(navigator, 'clipboard', { value: { write }, configurable: true })
  renderAt('/convert')
  await userEvent.type(screen.getByLabelText('your message'), 'yo')
  await userEvent.click(screen.getByRole('button', { name: /copy image/i }))
  expect(write).toHaveBeenCalled()
  expect(await screen.findByText('copied!')).toBeInTheDocument()
})

test('buttons are disabled until there is a message', () => {
  renderAt('/convert')
  expect(screen.getByRole('button', { name: /download png/i })).toBeDisabled()
})

test('a failed render says so instead of failing silently', async () => {
  vi.mocked(renderPng).mockRejectedValueOnce(new Error('too big'))
  renderAt('/convert')
  await userEvent.type(screen.getByLabelText('your message'), 'hi')
  await userEvent.click(screen.getByRole('button', { name: /download png/i }))
  expect(await screen.findByText(/couldn't make the image/)).toBeInTheDocument()
})

test('the image background, ink, size and line width can be changed and are remembered', async () => {
  const view = renderAt('/convert')
  await userEvent.type(screen.getByLabelText('your message'), 'meet me at noon')
  await openSettings()
  await userEvent.click(screen.getByRole('button', { name: 'transparent' }))
  await userEvent.click(screen.getByRole('button', { name: 'large' }))
  await userEvent.click(screen.getByRole('button', { name: '8' }))
  await userEvent.click(screen.getByRole('button', { name: /download png/i }))
  expect(renderPng).toHaveBeenLastCalledWith(['MEET ME', 'AT NOON'], { bg: 'transparent', fg: '#111111', scale: 4 })
  await userEvent.click(screen.getByRole('button', { name: 'light' }))
  await userEvent.click(screen.getByRole('button', { name: /download png/i }))
  expect(renderPng).toHaveBeenLastCalledWith(['MEET ME', 'AT NOON'], { bg: 'transparent', fg: '#ffffff', scale: 4 })
  view.unmount()
  renderAt('/convert')
  await openSettings()
  expect(screen.getByRole('button', { name: 'transparent' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('button', { name: 'large' })).toHaveAttribute('aria-pressed', 'true')
})

test('black background gets white ink by default', async () => {
  renderAt('/convert')
  await userEvent.type(screen.getByLabelText('your message'), 'hi')
  await openSettings()
  await userEvent.click(within(screen.getByRole('group', { name: 'background' })).getByRole('button', { name: 'black' }))
  await userEvent.click(screen.getByRole('button', { name: /download png/i }))
  expect(renderPng).toHaveBeenLastCalledWith(['HI'], { bg: '#111111', fg: '#ffffff', scale: 2 })
})

test('the preview uses the chosen colors', async () => {
  renderAt('/convert')
  await openSettings()
  await userEvent.click(within(screen.getByRole('group', { name: 'background' })).getByRole('button', { name: 'black' }))
  expect(screen.getByTestId('convert-preview')).toHaveStyle({ background: '#111111', color: '#ffffff' })
})
