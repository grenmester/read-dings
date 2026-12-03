// Small browser helpers shared across pages.
import type { MouseEvent } from 'react'

/**
 * After a mouse click, drop focus from the button, so a later Enter means the page's shortcut
 * ("continue") rather than clicking the same button again. Keyboard clicks keep their focus.
 */
export function blurAfterClick(e: MouseEvent<HTMLElement>): void {
  if (e.detail > 0) e.currentTarget.blur()
}

/** True on touch-first devices, where focusing a hidden input pops up the on-screen keyboard. */
export function coarsePointer(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
}

export interface ThemeColors {
  bg: string
  fg: string
  muted: string
  accent: string
}

/** The current theme's colors, read from its CSS variables (for drawing on canvases). */
export function themeColors(): ThemeColors {
  const style = getComputedStyle(document.documentElement)
  const get = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback
  return { bg: get('--bg', '#16181d'), fg: get('--fg', '#d9d6cf'), muted: get('--muted', '#7f8288'), accent: get('--accent', '#e2b86b') }
}

/** Whether this browser can put an image on the clipboard. */
export function canCopyImages(): boolean {
  return typeof window !== 'undefined' && typeof window.ClipboardItem === 'function' && !!navigator.clipboard?.write
}

/** Saves a blob as a file download. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  // Some browsers cancel the download if the URL is revoked in the same tick.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
