import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderAt } from '../test/render'

test('nav links reach every mode', async () => {
  renderAt('/')
  for (const [name, heading] of [
    ['flashcards', 'flashcards'],
    ['draw', 'draw'],
    ['type', 'type'],
    ['convert', 'convert'],
  ]) {
    await userEvent.click(screen.getByRole('link', { name }))
    expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument()
  }
})

test('the beginner note shows for a fresh visitor and can be dismissed for good', async () => {
  const { unmount } = renderAt('/flashcards')
  expect(screen.getByText(/new to dings/i)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'dismiss' }))
  expect(screen.queryByText(/new to dings/i)).not.toBeInTheDocument()
  unmount()
  renderAt('/draw')
  expect(screen.queryByText(/new to dings/i)).not.toBeInTheDocument()
})

test('the beginner note is hidden once a lesson is done', () => {
  localStorage.setItem('read-dings:progress', JSON.stringify({ completed: [1] }))
  renderAt('/type')
  expect(screen.queryByText(/new to dings/i)).not.toBeInTheDocument()
})

test('the beginner note links to the lessons', () => {
  renderAt('/convert')
  expect(screen.getByRole('link', { name: /start with the lessons/i })).toHaveAttribute('href', '/learn')
})
