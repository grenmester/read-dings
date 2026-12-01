import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderAt } from '../test/render'

test('fresh visitor sees start lesson 1 and all 17 lessons', () => {
  renderAt('/')
  expect(screen.getByRole('link', { name: /start lesson 1/ })).toHaveAttribute('href', '/learn/1')
  expect(screen.getAllByRole('link', { name: /^lesson \d+/ })).toHaveLength(17)
})

test('returning visitor sees continue at the first incomplete lesson', () => {
  localStorage.setItem('read-dings:progress', JSON.stringify({ completed: [1, 2] }))
  renderAt('/')
  expect(screen.getByRole('link', { name: /continue lesson 3/ })).toHaveAttribute('href', '/learn/3')
  expect(screen.getByRole('link', { name: /^lesson 1:.*done/ })).toBeInTheDocument()
})

test('headline reveals English when activated', async () => {
  renderAt('/')
  const headline = screen.getByRole('button', { name: 'LEARN TO READ' })
  expect(headline).not.toHaveTextContent('LEARN TO READ')
  await userEvent.click(headline)
  expect(headline).toHaveTextContent('LEARN TO READ')
})

test('the theme menu switches themes and remembers the choice', async () => {
  renderAt('/')
  const toggle = screen.getByRole('button', { name: /theme/ })
  expect(screen.queryByRole('menu', { name: 'themes' })).not.toBeInTheDocument()
  await userEvent.click(toggle)
  expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await userEvent.click(screen.getByRole('menuitemradio', { name: /forest/ }))
  expect(document.documentElement.dataset.theme).toBe('forest')
  expect(JSON.parse(localStorage.getItem('read-dings:theme')!)).toBe('forest')
  expect(screen.queryByRole('menu', { name: 'themes' })).not.toBeInTheDocument()
  await userEvent.click(toggle)
  expect(screen.getByRole('menuitemradio', { name: /forest/ })).toHaveAttribute('aria-checked', 'true')
  expect(screen.getAllByRole('menuitemradio').length).toBeGreaterThanOrEqual(8)
})

test('escape closes the theme menu', async () => {
  renderAt('/')
  await userEvent.click(screen.getByRole('button', { name: /theme/ }))
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('menu', { name: 'themes' })).not.toBeInTheDocument()
})

test('the footer credits the author with links', () => {
  renderAt('/')
  const footer = screen.getByRole('contentinfo')
  expect(footer).toHaveTextContent(/made by Jacky Lee/)
  expect(footer).toHaveTextContent("© 2026")
  expect(screen.getByRole('link', { name: 'github' })).toHaveAttribute('href', 'https://github.com/grenmester')
  expect(screen.getByRole('link', { name: 'twitter' })).toHaveAttribute('href', 'https://x.com/grenmester')
})

test('the learn link stays highlighted inside a lesson', () => {
  renderAt('/learn/3')
  expect(screen.getByRole('link', { name: 'learn' })).toHaveAttribute('aria-current', 'page')
})
