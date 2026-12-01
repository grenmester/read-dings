import { expect, test } from 'vitest'
import { loadTheme, THEMES } from './theme'

test('an unknown saved theme falls back to dark or light', () => {
  localStorage.setItem('read-dings:theme', JSON.stringify('nope'))
  expect(['dark', 'light']).toContain(loadTheme())
})

test('a saved theme is kept', () => {
  localStorage.setItem('read-dings:theme', JSON.stringify('ocean'))
  expect(loadTheme()).toBe('ocean')
})

test('theme ids are unique', () => {
  expect(new Set(THEMES.map((t) => t.id)).size).toBe(THEMES.length)
})
