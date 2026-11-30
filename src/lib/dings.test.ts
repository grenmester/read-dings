import { expect, test } from 'vitest'
import { toSegments } from './dings'
import { seededRng, shuffle } from './rng'

test('only target letters become glyphs; text is uppercased', () => {
  expect(toSegments('a cab', new Set(['A']))).toEqual([
    { kind: 'glyph', letter: 'A' },
    { kind: 'text', char: ' ' },
    { kind: 'text', char: 'C' },
    { kind: 'glyph', letter: 'A' },
    { kind: 'text', char: 'B' },
  ])
})

test('seededRng is deterministic', () => {
  expect(seededRng(1)()).toBe(seededRng(1)())
  expect(seededRng(1)()).not.toBe(seededRng(2)())
})

test('shuffle keeps every item and does not mutate the input', () => {
  const items = [1, 2, 3, 4, 5]
  const out = shuffle(items, seededRng(3))
  expect([...out].sort()).toEqual(items)
  expect(items).toEqual([1, 2, 3, 4, 5])
})
