import { getLesson } from '../content/course'
import { LETTERS, type Letter } from '../content/glyphs/glyphs'
import { loadProgress } from './progress'
import { readJson, writeJson } from './storage'
import { storageKey } from '../content/site'

export type LetterSet = 'learned' | 'all' | 'custom'

/** Targets of completed lessons, in A-Z order. */
export function learnedLetters(): Letter[] {
  const learned = new Set(loadProgress().completed.flatMap((id) => getLesson(id)?.targets ?? []))
  return LETTERS.filter((l) => learned.has(l))
}

/**
 * The letters for a set. "learned" and "custom" fall back to all letters when they'd be empty
 * (nothing learned yet, nothing picked yet).
 */
export function lettersFor(set: LetterSet, custom: readonly Letter[] = []): { letters: Letter[]; fellBack: boolean } {
  if (set === 'all') return { letters: [...LETTERS], fellBack: false }
  const chosen = set === 'learned' ? learnedLetters() : LETTERS.filter((l) => custom.includes(l))
  return chosen.length ? { letters: chosen, fellBack: false } : { letters: [...LETTERS], fellBack: true }
}

const key = (mode: string) => storageKey(`letters:${mode}`)

export function loadLetterSet(mode: string): LetterSet {
  const saved = readJson(key(mode))
  if (saved === 'learned' || saved === 'all' || saved === 'custom') return saved
  return loadProgress().completed.length ? 'learned' : 'all'
}

export function saveLetterSet(mode: string, set: LetterSet): void {
  writeJson(key(mode), set)
}

const customKey = (mode: string) => storageKey(`letters:${mode}:custom`)

export function loadCustomLetters(mode: string): Letter[] {
  const saved = readJson(customKey(mode))
  return Array.isArray(saved) ? LETTERS.filter((l) => saved.includes(l)) : []
}

export function saveCustomLetters(mode: string, letters: readonly Letter[]): void {
  writeJson(customKey(mode), letters)
}
