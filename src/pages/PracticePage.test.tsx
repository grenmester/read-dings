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

test('practice starts with only the lesson glyphs and ends with earlier ones too', () => {
  renderAt('/learn/14/practice')
  const area = screen.getByTestId('typing-area')
  const words = area.dataset.text!.split(' ')
  const cells = [...area.querySelectorAll('.cell')]
  const letterAt = (i: number) => cells[i].getAttribute('data-letter')
  // first three words: only R S T can be glyphs
  let pos = 0
  for (const word of words.slice(0, 3)) {
    for (let j = 0; j < word.length; j++) {
      const glyph = letterAt(pos + j)
      if (glyph) expect('RST').toContain(glyph)
      else expect('RST').not.toContain(word[j])
    }
    pos += word.length + 1
  }
  // last word: the lesson's glyphs plus everything it mixes in (M-Q and U here) are glyphs
  const last = words[words.length - 1]
  const start = cells.length - last.length
  for (let j = 0; j < last.length; j++) {
    const learned = 'MNOPQRSTU'.includes(last[j])
    expect(letterAt(start + j) !== null).toBe(learned)
  }
})
