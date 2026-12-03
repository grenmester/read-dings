import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { GLYPHS, type Letter } from './content/glyphs/glyphs'
import { renderAt } from './test/render'

test('a skip link jumps past the header to the main content', () => {
  renderAt('/type')
  const skip = screen.getByRole('link', { name: 'skip to content' })
  expect(skip).toHaveAttribute('href', '#main')
  expect(document.getElementById('main')?.tagName).toBe('MAIN')
})

test('lesson pages have a main heading', () => {
  renderAt('/learn/3')
  expect(screen.getByRole('heading', { level: 1, name: 'lesson 3 · I' })).toBeInTheDocument()
})

test('the drill glyph is described by its picture for screen readers', async () => {
  renderAt('/learn/2')
  await userEvent.keyboard('{Enter}')
  const letter = document.querySelector('.drill-glyph')!.getAttribute('data-letter') as Letter
  expect(screen.getByRole('img', { name: GLYPHS[letter].name })).toBeInTheDocument()
})

test('the flashcard glyph is described by its picture', () => {
  renderAt('/flashcards')
  const letter = document.querySelector('.flashcard')!.getAttribute('data-letter') as Letter
  expect(within(document.querySelector('.flashcard') as HTMLElement).getByRole('img', { name: GLYPHS[letter].name })).toBeInTheDocument()
})

test('the convert preview reads as the message itself', async () => {
  renderAt('/convert')
  await userEvent.type(screen.getByLabelText('your message'), 'hi there')
  expect(screen.getByTestId('convert-preview')).toHaveAttribute('aria-label', 'preview: HI THERE')
})

test('the theme menu works with arrow keys, and Tab closes it', async () => {
  renderAt('/')
  await userEvent.click(screen.getByRole('button', { name: /^theme:/ }))
  const items = screen.getAllByRole('menuitemradio')
  const current = items.findIndex((i) => i.getAttribute('aria-checked') === 'true')
  expect(items[current]).toHaveFocus()
  await userEvent.keyboard('{ArrowDown}')
  expect(items[(current + 1) % items.length]).toHaveFocus()
  await userEvent.keyboard('{End}')
  expect(items[items.length - 1]).toHaveFocus()
  await userEvent.keyboard('{Home}')
  expect(items[0]).toHaveFocus()
  await userEvent.keyboard('{ArrowUp}')
  expect(items[items.length - 1]).toHaveFocus()
  await userEvent.keyboard('{Tab}')
  expect(screen.queryByRole('menu', { name: 'themes' })).not.toBeInTheDocument()
})

test('menu buttons say what they control', () => {
  renderAt('/')
  expect(screen.getByRole('button', { name: 'menu' })).toHaveAttribute('aria-controls', 'site-nav')
  expect(document.getElementById('site-nav')).toBeInTheDocument()
})
