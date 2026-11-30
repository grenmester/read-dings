import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { renderAt } from '../test/render'

afterEach(() => vi.restoreAllMocks())

test('the lessons toggle opens and closes the sidebar', async () => {
  renderAt('/learn/3')
  const toggle = screen.getByRole('button', { name: 'lessons' })
  expect(screen.queryByRole('navigation', { name: 'all lessons' })).not.toBeInTheDocument()
  await userEvent.click(toggle)
  expect(toggle).toHaveAttribute('aria-expanded', 'true')
  const nav = screen.getByRole('navigation', { name: 'all lessons' })
  expect(within(nav).getAllByRole('link')).toHaveLength(17)
  await userEvent.click(toggle)
  expect(screen.queryByRole('navigation', { name: 'all lessons' })).not.toBeInTheDocument()
})

test('the open state is remembered', async () => {
  const { unmount } = renderAt('/learn/3')
  await userEvent.click(screen.getByRole('button', { name: 'lessons' }))
  unmount()
  renderAt('/learn/4')
  expect(screen.getByRole('navigation', { name: 'all lessons' })).toBeInTheDocument()
})

test('marks the current lesson and jumps to another', async () => {
  localStorage.setItem('read-dings:sidebar', 'true')
  renderAt('/learn/3')
  const nav = screen.getByRole('navigation', { name: 'all lessons' })
  expect(within(nav).getByRole('link', { name: /^lesson 3:/ })).toHaveAttribute('aria-current', 'page')
  await userEvent.click(within(nav).getByRole('link', { name: /^lesson 1:/ }))
  expect(screen.getByText('lesson 1 · A')).toBeInTheDocument()
  expect(screen.getByText('victory hand')).toBeInTheDocument()
})

test('shows on the practice page too', () => {
  renderAt('/learn/3/practice')
  expect(screen.getByRole('button', { name: 'lessons' })).toBeInTheDocument()
})

test('still toggles when storage is blocked', async () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('denied')
  })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('denied')
  })
  renderAt('/learn/3')
  await userEvent.click(screen.getByRole('button', { name: 'lessons' }))
  expect(screen.getByRole('navigation', { name: 'all lessons' })).toBeInTheDocument()
})

test('the panel has its own close button', async () => {
  localStorage.setItem('read-dings:sidebar', 'true')
  renderAt('/learn/3')
  const nav = screen.getByRole('navigation', { name: 'all lessons' })
  await userEvent.click(within(nav).getByRole('button', { name: 'close lessons' }))
  expect(screen.queryByRole('navigation', { name: 'all lessons' })).not.toBeInTheDocument()
})

test('tapping outside the panel closes it', async () => {
  localStorage.setItem('read-dings:sidebar', 'true')
  renderAt('/learn/3')
  await userEvent.click(screen.getByTestId('sidebar-backdrop'))
  expect(screen.queryByRole('navigation', { name: 'all lessons' })).not.toBeInTheDocument()
})

test('on narrow screens, picking a lesson closes the sidebar for good', async () => {
  localStorage.setItem('read-dings:sidebar', 'true')
  renderAt('/learn/3')
  const nav = screen.getByRole('navigation', { name: 'all lessons' })
  await userEvent.click(within(nav).getByRole('link', { name: /^lesson 1:/ }))
  expect(screen.getByText('lesson 1 · A')).toBeInTheDocument()
  expect(screen.queryByRole('navigation', { name: 'all lessons' })).not.toBeInTheDocument()
})

test('enter on the focused lessons toggle opens the sidebar without advancing the lesson', async () => {
  renderAt('/learn/2')
  screen.getByRole('button', { name: 'lessons' }).focus()
  await userEvent.keyboard('{Enter}')
  expect(screen.getByRole('navigation', { name: 'all lessons' })).toBeInTheDocument()
  expect(screen.getByText('meet the new glyph')).toBeInTheDocument()
})
