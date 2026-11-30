import { readJson, writeJson } from './storage'

export type Theme = 'dark' | 'light'

const KEY = 'read-dings:theme'

export function loadTheme(): Theme {
  const saved = readJson(KEY)
  if (saved === 'dark' || saved === 'light') return saved
  const prefersLight = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: light)').matches
  return prefersLight ? 'light' : 'dark'
}

export function saveTheme(theme: Theme): void {
  writeJson(KEY, theme)
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
}
