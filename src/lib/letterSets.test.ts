import { expect, test } from 'vitest'
import { LETTERS } from '../content/glyphs/glyphs'
import { learnedLetters, lettersFor, loadLetterSet, saveLetterSet } from './letterSets'
import { markComplete } from './progress'

test('learnedLetters lists targets of completed lessons in A-Z order', () => {
  markComplete(8)
  markComplete(1)
  expect(learnedLetters()).toEqual(['A', 'B', 'C', 'D'])
})

test('"learned" falls back to every letter when nothing is learned yet', () => {
  expect(lettersFor('learned')).toEqual({ letters: [...LETTERS], fellBack: true })
  expect(lettersFor('all')).toEqual({ letters: [...LETTERS], fellBack: false })
})

test('the default set depends on progress and the choice is remembered per mode', () => {
  expect(loadLetterSet('flashcards')).toBe('all')
  markComplete(1)
  expect(loadLetterSet('flashcards')).toBe('learned')
  saveLetterSet('flashcards', 'all')
  expect(loadLetterSet('flashcards')).toBe('all')
  expect(loadLetterSet('draw')).toBe('learned')
})
