import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderAt } from '../test/render'

test('the landing page explains the site to someone with no context', () => {
  renderAt('/')
  expect(screen.getByRole('heading', { level: 1, name: /learn to read dings/i })).toBeInTheDocument()
  expect(screen.getByText(/type a letter and you get a\s+little picture instead/)).toBeInTheDocument()
  expect(screen.getByText(/symbol fonts/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /start lesson 1/ })).toHaveAttribute('href', '/learn/1')
  expect(screen.getByRole('link', { name: /take the typing test/ })).toHaveAttribute('href', '/type')
})

test('the landing page continues where a returning learner left off', () => {
  localStorage.setItem('read-dings:progress', JSON.stringify({ completed: [1, 2] }))
  renderAt('/')
  expect(screen.getByRole('link', { name: /continue lesson 3/ })).toHaveAttribute('href', '/learn/3')
})

test('the landing page links to every part of the site', () => {
  renderAt('/')
  const modes = screen.getByRole('list', { name: 'what you can do' })
  const hrefs = [...modes.querySelectorAll('a')].map((a) => a.getAttribute('href'))
  expect(hrefs).toEqual(['/learn', '/flashcards', '/draw', '/type', '/convert'])
})

test('the title turns into dings on hover or tap, without changing size', async () => {
  renderAt('/')
  const title = screen.getByRole('button', { name: 'learn to read dings' })
  expect(title.closest('h1')).not.toBeNull()
  const english = title.querySelector('.headline-english')!
  const glyphs = title.querySelector('.headline-glyphs')!
  expect(english).not.toHaveClass('hidden')
  expect(glyphs).toHaveClass('hidden')
  await userEvent.click(title)
  expect(english).toHaveClass('hidden')
  expect(glyphs).not.toHaveClass('hidden')
})

test('the landing page shows the whole alphabet and no separate glyph headline', () => {
  renderAt('/')
  expect(screen.queryByRole('button', { name: 'LEARN TO READ' })).not.toBeInTheDocument()
  const alphabet = screen.getByRole('list', { name: 'the dings alphabet' })
  expect(alphabet.querySelectorAll('li')).toHaveLength(26)
  expect(alphabet).toHaveTextContent('A')
  expect(alphabet).toHaveTextContent('Z')
})

test('the landing page skips the extra hint and fine print', () => {
  renderAt('/')
  expect(screen.queryByText(/hover or tap to read it/)).not.toBeInTheDocument()
  expect(screen.queryByText(/no sign-up/)).not.toBeInTheDocument()
})
