import { expect, test } from 'vitest'
import { flag, oneOf } from './useStored'

test('oneOf keeps a saved value only if it is still an option', () => {
  const parse = oneOf([10, 25, 50] as const, 25)
  expect(parse(50)).toBe(50)
  expect(parse(99)).toBe(25)
  expect(parse(null)).toBe(25)
})

test('flag keeps saved booleans and falls back otherwise', () => {
  expect(flag(true)(false)).toBe(false)
  expect(flag(true)('yes')).toBe(true)
})
