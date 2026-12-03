import { readJson, writeJson } from './storage'
import { storageKey } from '../content/site'

export interface ThemeDef {
  id: string
  scheme: 'dark' | 'light'
  bg: string
  fg: string
  muted: string
  faint: string
  accent: string
  error: string
}

/** Color themes: edit or add palettes here; every color the site uses comes from these six. */
export const THEMES: ThemeDef[] = [
  { id: 'dark', scheme: 'dark', bg: '#16181d', fg: '#d9d6cf', muted: '#7f8288', faint: '#2a2d34', accent: '#e2b86b', error: '#e06c6c' },
  { id: 'light', scheme: 'light', bg: '#f4f1ea', fg: '#2b2a27', muted: '#6f6c65', faint: '#e2ddd2', accent: '#8d6522', error: '#bc4242' },
  { id: 'ink', scheme: 'dark', bg: '#000000', fg: '#f2f2f2', muted: '#767676', faint: '#222222', accent: '#ffffff', error: '#ff5f5f' },
  { id: 'paper', scheme: 'light', bg: '#ffffff', fg: '#1a1a1a', muted: '#757575', faint: '#ececec', accent: '#1a1a1a', error: '#d03c3c' },
  { id: 'forest', scheme: 'dark', bg: '#18211b', fg: '#cfdcc8', muted: '#7b8c7d', faint: '#26332a', accent: '#9ccf7f', error: '#e07a6a' },
  { id: 'ocean', scheme: 'dark', bg: '#0f1b26', fg: '#cfe0ea', muted: '#708697', faint: '#1c2c3a', accent: '#6cc4e0', error: '#ef7b7b' },
  { id: 'dusk', scheme: 'dark', bg: '#1d1826', fg: '#ddd3ea', muted: '#8b7e9e', faint: '#2c2438', accent: '#c79bf2', error: '#ef7f9a' },
  { id: 'terminal', scheme: 'dark', bg: '#0b0f0b', fg: '#b8f5b8', muted: '#5b885b', faint: '#162016', accent: '#4dff7a', error: '#ff6b6b' },
  { id: 'rose', scheme: 'light', bg: '#fbf1f1', fg: '#3d2a2e', muted: '#80676c', faint: '#f0dfe0', accent: '#b14c61', error: '#b23a3a' },
  { id: 'sand', scheme: 'light', bg: '#efe6d4', fg: '#3b3326', muted: '#716550', faint: '#e0d4bc', accent: '#2c7166', error: '#ac4337' },
]

export type Theme = string

const KEY = storageKey('theme')

export function getTheme(id: Theme): ThemeDef {
  return THEMES.find((t) => t.id === id) ?? THEMES[0]
}

export function loadTheme(): Theme {
  const saved = readJson(KEY)
  if (THEMES.some((t) => t.id === saved)) return saved as Theme
  const prefersLight = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: light)').matches
  return prefersLight ? 'light' : 'dark'
}

export function saveTheme(theme: Theme): void {
  writeJson(KEY, theme)
}

export function applyTheme(theme: Theme): void {
  const def = getTheme(theme)
  const root = document.documentElement
  root.dataset.theme = def.id
  root.style.colorScheme = def.scheme
  for (const key of ['bg', 'fg', 'muted', 'faint', 'accent', 'error'] as const) root.style.setProperty(`--${key}`, def[key])
  root.style.setProperty('--correct', def.fg)
}
