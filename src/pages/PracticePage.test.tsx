import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderAt } from '../test/render'

test('practice shows results after typing the stream and restarts with tab', async () => {
  renderAt('/learn/8/practice')
  const text = screen.getByTestId('typing-area').dataset.text!
  expect(text.split(' ')).toHaveLength(25)
  await userEvent.keyboard(text.toLowerCase())
  expect(screen.getByText(/wpm/i)).toBeInTheDocument()
  expect(screen.getByText(/100%/)).toBeInTheDocument()
  await userEvent.keyboard('{Tab}')
  expect(screen.getByTestId('typing-area')).toBeInTheDocument()
})

test('invalid practice id redirects home', () => {
  renderAt('/learn/42/practice')
  expect(screen.getByRole('link', { name: /start lesson 1/ })).toBeInTheDocument()
})

test('escape goes back to the lesson', async () => {
  renderAt('/learn/8/practice')
  await userEvent.keyboard('{Escape}')
  expect(screen.getByText(/lesson 8/)).toBeInTheDocument()
  expect(screen.getByText('meet the new glyphs')).toBeInTheDocument()
})
