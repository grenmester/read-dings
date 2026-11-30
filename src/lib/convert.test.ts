import { expect, test } from 'vitest'
import { layoutLines } from './convert'

test('uppercases and wraps at spaces', () => {
  expect(layoutLines('meet me at the old oak tree at noon', 12)).toEqual(['MEET ME AT', 'THE OLD OAK', 'TREE AT NOON'])
})

test('hard-wraps words longer than a line', () => {
  expect(layoutLines('abcdefghij', 4)).toEqual(['ABCD', 'EFGH', 'IJ'])
})

test('keeps line breaks, collapses spaces, trims', () => {
  expect(layoutLines('  hi   there\n\nyou  ', 24)).toEqual(['HI THERE', '', 'YOU'])
})

test('blank input gives no lines', () => {
  expect(layoutLines('', 24)).toEqual([])
  expect(layoutLines('   \n  ', 24)).toEqual([])
})

test('digits, punctuation and other characters pass through', () => {
  expect(layoutLines('meet @ 9pm! café', 24)).toEqual(['MEET @ 9PM! CAFÉ'])
})
