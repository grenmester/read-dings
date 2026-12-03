import { readJson, writeJson } from './storage'
import { storageKey } from '../content/site'

const KEY = storageKey('sidebar')
export const WIDE_QUERY = '(min-width: 1200px)'

export function isWide(): boolean {
  return typeof matchMedia === 'function' && matchMedia(WIDE_QUERY).matches
}

/** Saved choice, or open by default on wide screens where it fits in the margin. */
export function loadSidebarOpen(): boolean {
  const saved = readJson(KEY)
  return typeof saved === 'boolean' ? saved : isWide()
}

export function saveSidebarOpen(open: boolean): void {
  writeJson(KEY, open)
}

