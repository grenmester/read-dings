import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderAt } from '../test/render'

const words = () => screen.getByTestId('typing-area').dataset.text!.split(' ')

test('defaults to 25 words, and the length setting changes it', async () => {
  renderAt('/type')
  expect(words()).toHaveLength(25)
  await userEvent.click(screen.getByRole('button', { name: '10' }))
  expect(words()).toHaveLength(10)
  await userEvent.click(screen.getByRole('button', { name: '50' }))
  expect(words()).toHaveLength(50)
})

test('the length is remembered', async () => {
  const { unmount } = renderAt('/type')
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
  await userEvent.click(screen.getByRole('button', { name: '10' }))
  const text = screen.getByTestId('typing-area').dataset.text!
  screen.getByLabelText('type the text').focus()
  await userEvent.keyboard(text.toLowerCase())
  expect(screen.getByText('wpm')).toBeInTheDocument()
  await userEvent.keyboard('{Tab}')
  expect(screen.getByTestId('typing-area')).toBeInTheDocument()
})
