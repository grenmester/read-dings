import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderAt } from '../test/render'

const card = () => document.querySelector('.flashcard')!.getAttribute('data-letter')!

test('typing the right letter moves to the next card and counts it', async () => {
  renderAt('/flashcards')
  const first = card()
  await userEvent.keyboard(first.toLowerCase())
  expect(card()).not.toBe(first)
  expect(screen.getByText('1 / 1 right')).toBeInTheDocument()
  expect(screen.getByText('streak 1')).toBeInTheDocument()
})

test('a wrong letter shows the answer and waits for it to be typed', async () => {
  renderAt('/flashcards')
  const first = card()
  const wrong = first === 'Q' ? 'z' : 'q'
  await userEvent.keyboard(wrong)
  expect(screen.getByText(`it's ${first}, type it to continue`)).toBeInTheDocument()
  expect(screen.getByText('0 / 1 right')).toBeInTheDocument()
  await userEvent.keyboard(wrong)
  expect(card()).toBe(first)
  expect(screen.getByText('0 / 1 right')).toBeInTheDocument()
  await userEvent.keyboard(first.toLowerCase())
  expect(card()).not.toBe(first)
  expect(screen.queryByText(/type it to continue/)).not.toBeInTheDocument()
})

test('keeps the best streak for the session', async () => {
  renderAt('/flashcards')
  await userEvent.keyboard(card().toLowerCase())
  await userEvent.keyboard(card().toLowerCase())
  const c = card()
  await userEvent.keyboard(c === 'Q' ? 'z' : 'q')
  await userEvent.keyboard(c.toLowerCase())
  expect(screen.getByText('streak 0')).toBeInTheDocument()
  expect(screen.getByText('best 2')).toBeInTheDocument()
})

test('tapping the hint below the card focuses the input too', async () => {
  renderAt('/flashcards')
  const input = screen.getByLabelText('type the letter')
  input.blur()
  await userEvent.click(await screen.findByText('tap here to type'))
  expect(input).toHaveFocus()
})

test('a custom letter set drills only the picked letters and is remembered', async () => {
  const view = renderAt('/flashcards')
  await userEvent.click(screen.getByRole('button', { name: 'custom' }))
  await userEvent.click(screen.getByRole('button', { name: 'B' }))
  await userEvent.click(screen.getByRole('button', { name: 'K' }))
  for (let i = 0; i < 6; i++) {
    expect(['B', 'K']).toContain(card())
    await userEvent.keyboard(card().toLowerCase())
  }
  expect(screen.getByText('6 / 6 right')).toBeInTheDocument()
  view.unmount()
  renderAt('/flashcards')
  expect(screen.getByRole('button', { name: 'custom' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('button', { name: 'K' })).toHaveAttribute('aria-pressed', 'true')
  expect(['B', 'K']).toContain(card())
})

test('a custom set with nothing picked uses every letter', async () => {
  renderAt('/flashcards')
  await userEvent.click(screen.getByRole('button', { name: 'custom' }))
  expect(screen.getByText(/pick letters below/)).toBeInTheDocument()
})

test('the input is set up for phones and focuses on tap', async () => {
  renderAt('/flashcards')
  const input = screen.getByLabelText('type the letter')
  expect(input).toHaveAttribute('autocorrect', 'off')
  expect(input).toHaveAttribute('autocapitalize', 'off')
  input.blur()
  await userEvent.click(document.querySelector('.flashcard')!)
  expect(input).toHaveFocus()
})

test('learned set only uses learned letters', async () => {
  localStorage.setItem('read-dings:progress', JSON.stringify({ completed: [1] }))
  renderAt('/flashcards')
  expect(card()).toBe('A')
  expect(screen.getByRole('button', { name: 'learned' })).toHaveAttribute('aria-pressed', 'true')
  await userEvent.click(screen.getByRole('button', { name: 'all A–Z' }))
  expect(screen.getByRole('button', { name: 'all A–Z' })).toHaveAttribute('aria-pressed', 'true')
})

test('keys that are not letters are ignored', async () => {
  renderAt('/flashcards')
  const first = card()
  await userEvent.keyboard(' 1!')
  expect(card()).toBe(first)
  expect(screen.getByText('0 / 0 right')).toBeInTheDocument()
})

test('clicking the letter set that is already on keeps the session', async () => {
  renderAt('/flashcards')
  await userEvent.keyboard(card().toLowerCase())
  await userEvent.click(screen.getByRole('button', { name: 'all A–Z' }))
  expect(screen.getByText('1 / 1 right')).toBeInTheDocument()
})

test('with no lessons done, the learned set is hidden and all A–Z is used', () => {
  localStorage.setItem('read-dings:letters:flashcards', JSON.stringify('learned'))
  renderAt('/flashcards')
  expect(screen.queryByRole('button', { name: 'learned' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'all A–Z' })).toHaveAttribute('aria-pressed', 'true')
})
