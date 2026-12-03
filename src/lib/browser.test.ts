import { afterEach, expect, test, vi } from 'vitest'
import { canCopyImages, themeColors } from './browser'

afterEach(() => {
  vi.unstubAllGlobals()
  document.documentElement.style.removeProperty('--fg')
})

test('theme colors come from the CSS variables, with fallbacks', () => {
  document.documentElement.style.setProperty('--fg', '#abcdef')
  const colors = themeColors()
  expect(colors.fg).toBe('#abcdef')
  expect(colors.bg).toMatch(/^#/)
})

test('image copying needs ClipboardItem and clipboard.write', () => {
  vi.stubGlobal('ClipboardItem', undefined)
  expect(canCopyImages()).toBe(false)
})
