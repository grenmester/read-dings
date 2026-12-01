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

test('headline reveals English when activated, without changing size', async () => {
  renderAt('/')
  const headline = screen.getByRole('button', { name: 'LEARN TO READ' })
  const english = headline.querySelector('.headline-english')!
  const glyphs = headline.querySelector('.headline-glyphs')!
  // Both versions are always laid out on top of each other; only visibility changes.
  expect(english).toHaveClass('hidden')
  expect(glyphs).not.toHaveClass('hidden')
  await userEvent.click(headline)
  expect(english).not.toHaveClass('hidden')
  expect(glyphs).toHaveClass('hidden')
})

test('the theme menu switches themes and remembers the choice', async () => {
  renderAt('/')
  const toggle = screen.getByRole('button', { name: /^theme:/ })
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
  await userEvent.click(screen.getByRole('button', { name: /^theme:/ }))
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

test('the theme icon flips between light and dark', async () => {
  renderAt('/')
  const flip = screen.getByRole('button', { name: 'switch light and dark' })
  const before = document.documentElement.style.colorScheme
  await userEvent.click(flip)
  expect(document.documentElement.style.colorScheme).not.toBe(before)
  expect(screen.queryByRole('menu', { name: 'themes' })).not.toBeInTheDocument()
  await userEvent.click(flip)
  expect(document.documentElement.style.colorScheme).toBe(before)
})

test('reset all progress lives on the home page and asks first', async () => {
  localStorage.setItem('read-dings:progress', JSON.stringify({ completed: [1, 2] }))
  renderAt('/')
  await userEvent.click(screen.getByRole('button', { name: 'reset all progress' }))
  await userEvent.click(screen.getByRole('button', { name: 'cancel' }))
  expect(screen.getByRole('link', { name: /continue lesson 3/ })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'reset all progress' }))
  await userEvent.click(screen.getByRole('button', { name: 'yes, reset' }))
  expect(screen.getByRole('link', { name: /start lesson 1/ })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'reset all progress' })).not.toBeInTheDocument()
})

test('the nav collapses behind a menu button that closes after picking a page', async () => {
  renderAt('/')
  const menu = screen.getByRole('button', { name: 'menu' })
  const nav = screen.getByRole('navigation', { name: 'site' })
  expect(menu).toHaveAttribute('aria-expanded', 'false')
  expect(nav).not.toHaveClass('open')
  await userEvent.click(menu)
  expect(menu).toHaveAttribute('aria-expanded', 'true')
  expect(nav).toHaveClass('open')
  await userEvent.click(screen.getByRole('link', { name: 'draw' }))
  expect(nav).not.toHaveClass('open')
})

test('the phone menu closes on escape, outside taps and the brand link', async () => {
  renderAt('/type')
  const menu = screen.getByRole('button', { name: 'menu' })
  const nav = screen.getByRole('navigation', { name: 'site' })
  await userEvent.click(menu)
  await userEvent.keyboard('{Escape}')
  expect(nav).not.toHaveClass('open')
  await userEvent.click(menu)
  await userEvent.click(document.querySelector('.site-footer')!)
  expect(nav).not.toHaveClass('open')
  await userEvent.click(menu)
  await userEvent.click(screen.getByRole('link', { name: 'read-dings' }))
  expect(nav).not.toHaveClass('open')
})
