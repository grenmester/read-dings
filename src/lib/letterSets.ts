import { getLesson } from '../course/course'
import { LETTERS, type Letter } from '../glyphs/glyphs'
import { loadProgress } from './progress'
import { readJson, writeJson } from './storage'

export type LetterSet = 'learned' | 'all'

/** Targets of completed lessons, in A-Z order. */
export function learnedLetters(): Letter[] {
  const learned = new Set(loadProgress().completed.flatMap((id) => getLesson(id)?.targets ?? []))
  return LETTERS.filter((l) => learned.has(l))
}

/** The letters for a set; "learned" falls back to all letters when nothing is learned yet. */
export function lettersFor(set: LetterSet): { letters: Letter[]; fellBack: boolean } {
  if (set === 'all') return { letters: [...LETTERS], fellBack: false }
  const learned = learnedLetters()
  return learned.length ? { letters: learned, fellBack: false } : { letters: [...LETTERS], fellBack: true }
}

const key = (mode: string) => `read-dings:letters:${mode}`

export function loadLetterSet(mode: string): LetterSet {
  const saved = readJson(key(mode))
  if (saved === 'learned' || saved === 'all') return saved
  return loadProgress().completed.length ? 'learned' : 'all'
}

export function saveLetterSet(mode: string, set: LetterSet): void {
  writeJson(key(mode), set)
}
