import { expect, test } from 'vitest'
import { LETTERS, type Letter } from '../content/glyphs/glyphs'
import { challengeUrl, decodeChallenge, encodeChallenge, testWords, type Challenge } from './challenge'

const sample: Challenge = { mode: 'time', amount: 30, letters: ['A', 'E', 'K', 'Z'], seed: 123456789, wpm: 42, accuracy: 97 }

test('a challenge survives a round trip through its code', () => {
  expect(decodeChallenge(encodeChallenge(sample))).toEqual(sample)
  const all: Challenge = { ...sample, mode: 'words', amount: 25, letters: [...LETTERS], seed: 0 }
  expect(decodeChallenge(encodeChallenge(all))).toEqual(all)
})

test('codes are short enough to share', () => {
  expect(encodeChallenge({ ...sample, letters: [...LETTERS], seed: 4294967295 }).length).toBeLessThanOrEqual(28)
})

test.each(['', 'nonsense', 't31.1.1.1.1', 'w25.0.1.1.1', 't30.zzzzzzzz.1.1.1', 't30.1.-1.1.1', 't30.1.1.999.1', 't30.1.1.1.101', 't30.1.1.1'])(
  'a broken code (%s) is rejected',
  (code) => {
    expect(decodeChallenge(code)).toBeNull()
  },
)

test('the same challenge always gives the same words', () => {
  expect(testWords(sample)).toEqual(testWords({ ...sample }))
  expect(testWords(sample)).not.toEqual(testWords({ ...sample, seed: 7 }))
})

test('words tests have that many words; timed tests have two per second', () => {
  expect(testWords({ ...sample, mode: 'words', amount: 10 })).toHaveLength(10)
  expect(testWords(sample)).toHaveLength(60)
})

test('words only use letters from the set where possible', () => {
  const set = new Set<Letter>(sample.letters)
  for (const w of testWords(sample)) expect([...w].some((c) => set.has(c as Letter))).toBe(true)
})

test('challenge links point at the type page', () => {
  expect(challengeUrl(sample)).toBe(`https://read-dings.vercel.app/type?c=${encodeChallenge(sample)}`)
})

test('an out-of-range score is capped so the link still opens', () => {
  expect(decodeChallenge(encodeChallenge({ ...sample, wpm: 612 }))?.wpm).toBe(400)
})
