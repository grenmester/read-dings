import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import Glyph from '../../components/Glyph'
import { GLYPHS, LETTERS, isLetter } from './glyphs'

test('every letter A-Z has a named glyph with markup', () => {
  expect(LETTERS).toHaveLength(26)
  for (const l of LETTERS) {
    expect(GLYPHS[l].letter).toBe(l)
    expect(GLYPHS[l].name.length).toBeGreaterThan(0)
    expect(GLYPHS[l].svg).toMatch(/<(path|circle|line|polyline|rect|ellipse)/)
  }
})

test('no two letters share the same svg', () => {
  expect(new Set(LETTERS.map((l) => GLYPHS[l].svg)).size).toBe(26)
})

test('isLetter accepts only uppercase A-Z', () => {
  expect(isLetter('A')).toBe(true)
  expect(isLetter('a')).toBe(false)
  expect(isLetter(' ')).toBe(false)
  expect(isLetter('AB')).toBe(false)
})

test('Glyph is hidden from screen readers unless labelled', () => {
  const { container, rerender } = render(<Glyph letter="A" />)
  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  rerender(<Glyph letter="A" label="victory hand" />)
  expect(screen.getByRole('img', { name: 'victory hand' })).toBeInTheDocument()
})
