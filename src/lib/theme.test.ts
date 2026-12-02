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

/** WCAG contrast ratio between two #rrggbb colors. */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

test.each(THEMES.map((t) => [t.id, t] as const))('%s theme text is readable (WCAG AA)', (_, t) => {
  expect(contrast(t.fg, t.bg), 'text').toBeGreaterThanOrEqual(7)
  expect(contrast(t.muted, t.bg), 'muted text').toBeGreaterThanOrEqual(4.5)
  expect(contrast(t.accent, t.bg), 'accent text').toBeGreaterThanOrEqual(4.5)
  expect(contrast(t.error, t.bg), 'error text').toBeGreaterThanOrEqual(4.5)
  // Muted text also sits on the faint panels (notes, banners, picked lessons).
  expect(contrast(t.muted, t.faint), 'muted on faint').toBeGreaterThanOrEqual(3)
})
