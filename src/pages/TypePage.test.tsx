import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderAt } from '../test/render'

const words = () => screen.getByTestId('typing-area').dataset.text!.split(' ')
const openSettings = () => userEvent.click(screen.getByRole('button', { name: /settings/ }))

test('defaults to 25 words, and the length setting changes it', async () => {
  renderAt('/type')
  expect(words()).toHaveLength(25)
  await openSettings()
  await userEvent.click(screen.getByRole('button', { name: '10' }))
  expect(words()).toHaveLength(10)
  await userEvent.click(screen.getByRole('button', { name: '50' }))
  expect(words()).toHaveLength(50)
})

test('the length is remembered', async () => {
  const { unmount } = renderAt('/type')
  await openSettings()
  await userEvent.click(screen.getByRole('button', { name: '10' }))
  unmount()
  renderAt('/type')
  expect(words()).toHaveLength(10)
})

test('every letter in the set shows as a glyph', () => {
  renderAt('/type')
  const area = screen.getByTestId('typing-area')
  const letters = area.dataset.text!.replace(/ /g, '').length
  expect(area.querySelectorAll('[data-letter]')).toHaveLength(letters)
})

test('reveal as you type turns typed glyphs back into letters', async () => {
  renderAt('/type')
  await openSettings()
  await userEvent.click(screen.getByRole('button', { name: /reveal as you type/ }))
  const area = screen.getByTestId('typing-area')
  const first = area.dataset.text![0]
  await userEvent.keyboard(first.toLowerCase())
  const cell = area.querySelector('.cell')!
  expect(cell.querySelector('svg')).toBeNull()
  expect(cell).toHaveTextContent(first)
})

test('shows results when done and restarts with tab', async () => {
  renderAt('/type')
  await openSettings()
  await userEvent.click(screen.getByRole('button', { name: '10' }))
  const text = screen.getByTestId('typing-area').dataset.text!
  screen.getByLabelText('type the text').focus()
  await userEvent.keyboard(text.toLowerCase())
  expect(screen.getByText('wpm')).toBeInTheDocument()
  await userEvent.keyboard('{Tab}')
  expect(screen.getByTestId('typing-area')).toBeInTheDocument()
})

test('settings are tucked away until opened', async () => {
  renderAt('/type')
  expect(screen.queryByRole('button', { name: '10' })).not.toBeInTheDocument()
  const toggle = screen.getByRole('button', { name: /settings/ })
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await openSettings()
  expect(toggle).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByRole('group', { name: 'letters' })).toBeInTheDocument()
})

test('the timer shows once typing starts and can be hidden', async () => {
  renderAt('/type')
  // The line is there from the start (empty) so the text doesn't jump on the first key.
  expect(screen.getByTestId('live-stats')).toHaveTextContent(/^$/)
  await userEvent.keyboard(words()[0][0].toLowerCase())
  expect(screen.getByTestId('live-stats')).toHaveTextContent(/^0s$/)
  await openSettings()
  await userEvent.click(screen.getByRole('button', { name: 'timer' }))
  expect(screen.queryByTestId('live-stats')).not.toBeInTheDocument()
})

test('live wpm is off by default and can be turned on', async () => {
  renderAt('/type')
  await openSettings()
  await userEvent.click(screen.getByRole('button', { name: 'live wpm' }))
  screen.getByLabelText('type the text').focus()
  await userEvent.keyboard(words()[0][0].toLowerCase())
  expect(screen.getByTestId('live-stats')).toHaveTextContent(/wpm/)
})

test('opening settings keeps the typing area focused', async () => {
  renderAt('/type')
  await openSettings()
  expect(screen.getByLabelText('type the text')).toHaveFocus()
})

test('on touch screens, settings do not pull focus back to the hidden input', async () => {
  const original = window.matchMedia
  window.matchMedia = ((q: string) => ({ matches: q.includes('coarse'), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
  try {
    renderAt('/type')
    screen.getByLabelText('type the text').blur()
    await openSettings()
    await userEvent.click(screen.getByRole('button', { name: 'live wpm' }))
    expect(screen.getByLabelText('type the text')).not.toHaveFocus()
  } finally {
    window.matchMedia = original
  }
})
