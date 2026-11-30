import { expect, test } from 'vitest'
import { accuracy, charStates, extraCount, mergeTallies, tallyGlyphs, tallyMisses, wpm } from './typing'

test('charStates is case-insensitive', () => {
  expect(charStates('CAT', 'cAx')).toEqual(['correct', 'correct', 'wrong'])
})

test('untyped positions are pending', () => {
  expect(charStates('CAT', 'C')).toEqual(['correct', 'pending', 'pending'])
})

test('overtyping does not throw and counts as wrong', () => {
  expect(charStates('HI', 'HIYA')).toEqual(['correct', 'correct'])
  expect(extraCount('HI', 'HIYA')).toBe(2)
  expect(accuracy('HI', 'HIYA')).toBe(0.5)
})

test('accuracy of empty input is 0, not NaN', () => {
  expect(accuracy('HI', '')).toBe(0)
})

test('wpm', () => {
  expect(wpm(50, 60000)).toBe(10)
  expect(wpm(50, 0)).toBe(0)
})

test('tallyGlyphs counts only target positions', () => {
  expect(tallyGlyphs('A CAB', 'a cxb', new Set(['A', 'B']))).toEqual({
    A: { right: 1, wrong: 1 },
    B: { right: 1, wrong: 0 },
  })
})

test('mergeTallies adds counts per letter', () => {
  expect(mergeTallies({ A: { right: 1, wrong: 0 } }, { A: { right: 2, wrong: 1 }, B: { right: 0, wrong: 1 } })).toEqual({
    A: { right: 3, wrong: 1 },
    B: { right: 0, wrong: 1 },
  })
})

test('tallyMisses counts a target right only with no misses', () => {
  expect(tallyMisses('CAB', [0, 2, 0], new Set(['A', 'B']))).toEqual({
    A: { right: 0, wrong: 1 },
    B: { right: 1, wrong: 0 },
  })
})
