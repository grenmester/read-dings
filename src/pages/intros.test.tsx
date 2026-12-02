import { screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderAt } from '../test/render'

test.each([
  ['/flashcards', /^see a glyph, type its letter$/],
  ['/draw', /^draw the glyph for each letter from memory$/],
  ['/type', /^a typing test written in dings$/],
  ['/convert', /^turn a message into dings$/],
  ['/learn', /17 short lessons/],
  ['/feedback', /found a bug/],
])('%s says what the page is for', (path, intro) => {
  renderAt(path)
  expect(screen.getByText(intro)).toHaveClass('tagline')
})

test('the custom letters note sits on its own line below the options', async () => {
  const { default: userEvent } = await import('@testing-library/user-event')
  renderAt('/flashcards')
  await userEvent.click(screen.getByRole('button', { name: 'custom' }))
  const note = screen.getByText(/pick letters below/)
  expect(note.tagName).toBe('P')
  expect(note.closest('[role="group"]')).toBeNull()
})
