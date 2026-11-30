import { useEffect, useRef } from 'react'

/** Calls `handler` when `key` is pressed anywhere on the page. */
export function useKey(key: string, handler: (e: KeyboardEvent) => void) {
  const ref = useRef(handler)
  useEffect(() => {
    ref.current = handler
  })
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (e.key === key) ref.current(e)
    }
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [key])
}
