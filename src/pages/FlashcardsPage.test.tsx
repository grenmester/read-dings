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

test('a wrong letter shows the answer', async () => {
  renderAt('/flashcards')
  const first = card()
  await userEvent.keyboard(first === 'Q' ? 'z' : 'q')
  expect(screen.getByText(`it's ${first}`)).toBeInTheDocument()
  expect(screen.getByText('0 / 1 right')).toBeInTheDocument()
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
