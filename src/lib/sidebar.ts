import { readJson, writeJson } from './storage'

const KEY = 'read-dings:sidebar'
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

/** True on touch-first devices, where focusing a hidden input pops up the on-screen keyboard. */
export function coarsePointer(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
}
