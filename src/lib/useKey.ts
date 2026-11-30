import { useEffect, useRef } from 'react'

/** Calls `handler` when `key` is pressed anywhere on the page. */
export function useKey(key: string, handler: (e: KeyboardEvent) => void) {
  const ref = useRef(handler)
  useEffect(() => {
    ref.current = handler
  })
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      // Enter on a focused button or link should activate it, not the page shortcut.
      if (e.key === 'Enter' && e.target instanceof Element && e.target.closest('button, a')) return
      if (e.key === key) ref.current(e)
    }
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [key])
}

/** Calls `handler` for every keydown on the page. */
export function useKeydown(handler: (e: KeyboardEvent) => void) {
  const ref = useRef(handler)
  useEffect(() => {
    ref.current = handler
  })
  useEffect(() => {
    const listener = (e: KeyboardEvent) => ref.current(e)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])
}
