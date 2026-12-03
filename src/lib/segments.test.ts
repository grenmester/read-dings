import { expect, test } from 'vitest'
import { rampGlyphs, rampSegments, toSegments } from './segments'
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

test('rampGlyphs adds the newest earlier letters as f grows', () => {
  expect(rampGlyphs(['O'], ['I', 'E', 'A'], 0)).toEqual(new Set(['O']))
  expect(rampGlyphs(['O'], ['I', 'E', 'A'], 0.5)).toEqual(new Set(['O', 'I', 'E']))
  expect(rampGlyphs(['O'], ['I', 'E', 'A'], 1)).toEqual(new Set(['O', 'I', 'E', 'A']))
})

test('rampSegments keeps the first words to targets and ends with every earlier letter', () => {
  const words = ['OAT', 'OAK', 'TOE', 'ODE', 'AIDE', 'OAR']
  const segs = rampSegments(words, ['O'], ['I', 'E', 'A'])
  const glyphLetters = (from: number, to: number) =>
    segs.slice(from, to).flatMap((s) => (s.kind === 'glyph' ? [s.letter] : []))
  // first three words: "OAT OAK TOE " covers indices 0..11
  expect(new Set(glyphLetters(0, 11))).toEqual(new Set(['O']))
  // last word: "OAR" — both O and A are glyphs
  expect(new Set(glyphLetters(segs.length - 3, segs.length))).toEqual(new Set(['O', 'A']))
  expect(segs.map((s) => (s.kind === 'glyph' ? s.letter : s.char)).join('')).toBe(words.join(' '))
})

test('earlier glyphs can join from the fourth word', () => {
  const prior = ['C', 'D', 'E', 'F', 'G', 'H', 'I'] as const
  const words = Array(10).fill('BCDEFGHI')
  const segs = rampSegments(words, ['B'], [...prior])
  const fourth = segs.slice(3 * 9, 3 * 9 + 8)
  expect(fourth.filter((s) => s.kind === 'glyph').length).toBeGreaterThan(1)
})
