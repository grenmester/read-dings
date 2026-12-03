import { useState } from 'react'
import { readJson, writeJson } from './storage'

/**
 * A setting remembered in localStorage. `parse` turns whatever was saved (possibly nothing, or
 * something stale from an older version) into a valid value.
 */
export function useStored<T>(key: string, parse: (saved: unknown) => T) {
  const [value, setValue] = useState<T>(() => parse(readJson(key)))
  const set = (next: T) => {
    writeJson(key, next)
    setValue(next)
  }
  return [value, set] as const
}

/** Parser for a choice from a fixed list. */
export const oneOf =
  <T,>(options: readonly T[], fallback: T) =>
  (saved: unknown): T =>
    options.includes(saved as T) ? (saved as T) : fallback

/** Parser for an on/off setting. */
export const flag =
  (fallback: boolean) =>
  (saved: unknown): boolean =>
    typeof saved === 'boolean' ? saved : fallback
