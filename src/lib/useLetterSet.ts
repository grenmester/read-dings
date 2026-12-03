import { useState } from 'react'
import type { Letter } from '../content/glyphs/glyphs'
import {
  learnedLetters,
  lettersFor,
  loadCustomLetters,
  loadLetterSet,
  saveCustomLetters,
  saveLetterSet,
  type LetterSet,
} from './letterSets'

/**
 * A mode's remembered letter set (learned, all, or a custom pick). Both changers return the
 * new letters in play (or null when nothing changed), so the page can start a new deck or test.
 */
export function useLetterSet(mode: string) {
  const [saved, setSet] = useState<LetterSet>(() => loadLetterSet(mode))
  const [custom, setCustom] = useState<Letter[]>(() => loadCustomLetters(mode))
  // With no lessons done, "learned" isn't offered and every letter is used.
  const hasLearned = learnedLetters().length > 0
  const set = saved === 'learned' && !hasLearned ? 'all' : saved
  const { letters, fellBack } = lettersFor(set, custom)

  const changeSet = (next: LetterSet): Letter[] | null => {
    if (next === set) return null
    saveLetterSet(mode, next)
    setSet(next)
    return lettersFor(next, custom).letters
  }

  const toggleLetter = (letter: Letter): Letter[] => {
    const next = custom.includes(letter) ? custom.filter((l) => l !== letter) : [...custom, letter]
    saveCustomLetters(mode, next)
    setCustom(next)
    return lettersFor(set, next).letters
  }

  return { set, custom, letters, fellBack, hasLearned, changeSet, toggleLetter }
}
