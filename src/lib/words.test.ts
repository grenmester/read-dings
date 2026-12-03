import { expect, test } from 'vitest'
import { WORDS } from '../content/words'
import { seededRng } from './rng'
import { pickWords } from './words'

test('WORDS are clean', () => {
  expect(WORDS.length).toBeGreaterThanOrEqual(600)
  for (const w of WORDS) expect(w).toMatch(/^[A-Z]{2,8}$/)
  expect(new Set(WORDS).size).toBe(WORDS.length)
})

test('pickWords only uses words containing a target letter', () => {
  const picked = pickWords(new Set(['A']), 100, seededRng(1))
  expect(picked).toHaveLength(100)
  for (const w of picked) expect(w).toContain('A')
})

test('pickWords never repeats back to back, even for rare letters', () => {
  const picked = pickWords(new Set(['Q']), 50, seededRng(7))
  expect(picked).toHaveLength(50)
  for (const w of picked) expect(w).toContain('Q')
  picked.slice(1).forEach((w, i) => expect(w).not.toBe(picked[i]))
})

test('pickWords falls back to all words when none contain a target', () => {
  expect(pickWords(new Set(['Q']), 5, seededRng(1), ['CAT', 'DOG'])).toHaveLength(5)
})
