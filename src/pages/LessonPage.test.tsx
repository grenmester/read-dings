import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { loadProgress } from '../lib/progress'
import { renderAt } from '../test/render'

test.each(['/learn/99', '/learn/abc', '/learn/0'])('%s redirects home', (path) => {
  renderAt(path)
  expect(screen.getByRole('link', { name: /start lesson 1/ })).toBeInTheDocument()
})

test('lesson 1 can be completed end to end by keyboard and is saved', async () => {
  renderAt('/learn/1')
  expect(screen.getByText('victory hand')).toBeInTheDocument()
  await userEvent.keyboard('{Enter}')
  for (let i = 0; i < 16; i++) await userEvent.keyboard('a')
  for (let i = 0; i < 5; i++) {
    const text = screen.getByTestId('typing-area').dataset.text!
    await userEvent.keyboard(text.toLowerCase())
  }
  expect(screen.getByText('lesson complete')).toBeInTheDocument()
  expect(loadProgress().completed).toContain(1)
  expect(screen.getByRole('link', { name: /next lesson/ })).toHaveAttribute('href', '/learn/2')
  expect(screen.getByRole('link', { name: /practice this lesson/ })).toHaveAttribute('href', '/learn/1/practice')
})

test('a wrong drill answer shows the correct letter', async () => {
  renderAt('/learn/1')
  await userEvent.keyboard('{Enter}z')
  expect(screen.getByText(/it's A/)).toBeInTheDocument()
})

test('family lessons show the look-alike glyph learned earlier', () => {
  renderAt('/learn/9')
  expect(screen.getByText(/you know this one/)).toBeInTheDocument()
  expect(screen.getByText('pointing left')).toBeInTheDocument()
})

test('escape leaves the lesson', async () => {
  renderAt('/learn/2')
  await userEvent.keyboard('{Escape}')
  expect(screen.getByRole('link', { name: /start lesson 1/ })).toBeInTheDocument()
})

test('drill shows a tap hint when its input loses focus', async () => {
  renderAt('/learn/1')
  await userEvent.keyboard('{Enter}')
  expect(screen.queryByText(/tap here to type/)).not.toBeInTheDocument()
  screen.getByLabelText('type the letter').blur()
  expect(await screen.findByText(/tap here to type/)).toBeInTheDocument()
})
