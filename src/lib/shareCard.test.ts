import { expect, test } from 'vitest'
import { LETTERS } from '../content/glyphs/glyphs'
import { cardSample, testLabel } from './shareCard'

test('the card sample is the start of the test, cut at a word', () => {
  expect(cardSample('MEET ME AT NOON BY THE OLD OAK TREE', 16)).toBe('MEET ME AT NOON')
  expect(cardSample('SHORT', 16)).toBe('SHORT')
  expect(cardSample('SUPERCALIFRAGILISTIC WORD', 8)).toBe('SUPERCAL')
})

test('the test label names the length and the letters', () => {
  expect(testLabel({ mode: 'time', amount: 30, letters: [...LETTERS], seed: 1 })).toBe('30s · all A–Z')
  expect(testLabel({ mode: 'words', amount: 25, letters: ['A', 'B'], seed: 1 })).toBe('25 words · 2 letters')
  expect(testLabel({ mode: 'time', amount: 15, letters: ['K'], seed: 1 })).toBe('15s · 1 letter')
})
