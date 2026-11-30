import { describe, expect, test } from 'vitest'
import { LETTERS, isLetter } from '../glyphs/glyphs'
import { COURSE, getLesson, glyphsInPlay, priorByRecency, priorLetters, readCount, targetsByRecency } from './course'
import { TRICKS } from './tricks'

test('17 lessons with ids 1..17 and every letter taught', () => {
  expect(COURSE.map((l) => l.id)).toEqual([...Array(17)].map((_, i) => i + 1))
  const taught = new Set(COURSE.filter((l) => !l.review).flatMap((l) => l.targets))
  expect([...taught].sort()).toEqual([...LETTERS])
})

describe.each(COURSE)('lesson $id', (lesson) => {
  const targets = new Set<string>(lesson.targets)

  const all = [...lesson.phrases.easy, ...lesson.phrases.hard]

  test('has 3-6 anchor words', () => {
    expect(lesson.anchorWords.length).toBeGreaterThanOrEqual(3)
    expect(lesson.anchorWords.length).toBeLessThanOrEqual(6)
  })

  test('has the right number of easy and hard phrases, all unique', () => {
    if (lesson.review) {
      expect(lesson.phrases.easy).toHaveLength(0)
      expect(lesson.phrases.hard.length).toBeGreaterThanOrEqual(15)
      expect(lesson.phrases.hard.length).toBeLessThanOrEqual(30)
    } else {
      for (const bank of [lesson.phrases.easy, lesson.phrases.hard]) {
        expect(bank.length).toBeGreaterThanOrEqual(8)
        expect(bank.length).toBeLessThanOrEqual(15)
      }
    }
    expect(new Set(all).size).toBe(all.length)
  })

  test('uses only A-Z and single spaces', () => {
    for (const p of [...all, ...lesson.anchorWords]) expect(p).toMatch(/^[A-Z]+( [A-Z]+)*$/)
  })

  test('phrases are 8-40 chars and dense in target letters', () => {
    for (const p of all) {
      expect(p.length, p).toBeGreaterThanOrEqual(8)
      expect(p.length, p).toBeLessThanOrEqual(40)
      const hits = [...p].filter((c) => isLetter(c) && targets.has(c)).length
      expect(hits, p).toBeGreaterThanOrEqual(lesson.review ? 3 : 2)
    }
  })

  test('anchor words each contain a target letter', () => {
    for (const w of lesson.anchorWords) expect([...w].some((c) => targets.has(c)), w).toBe(true)
  })
})

test('every letter has a trick', () => {
  for (const l of LETTERS) expect(TRICKS[l].length).toBeGreaterThan(0)
})

test('priorLetters', () => {
  expect(priorLetters(1)).toEqual([])
  expect(new Set(priorLetters(8))).toEqual(new Set(['A', 'E', 'I', 'O', 'U', 'Y']))
  expect(priorLetters(9)).not.toContain('F')
})

test('getLesson', () => {
  expect(getLesson(3)?.targets).toEqual(['I'])
  expect(getLesson(18)).toBeUndefined()
})

test('priorByRecency lists earlier letters newest first', () => {
  const prior = priorByRecency(9)
  expect(prior.slice(0, 3)).toEqual(['B', 'C', 'D'])
  expect(prior[prior.length - 1]).toBe('A')
  expect(prior).not.toContain('F')
})

test('targetsByRecency orders review targets newest first', () => {
  expect(targetsByRecency(getLesson(7)!)).toEqual(['Y', 'U', 'O', 'I', 'E', 'A'])
  expect(targetsByRecency(getLesson(9)!)).toEqual(['F', 'G', 'H'])
})

test('readCount grows with the glyphs in play', () => {
  expect(readCount(getLesson(1)!)).toBe(1)
  expect(readCount(getLesson(2)!)).toBe(2)
  expect(readCount(getLesson(17)!)).toBe(6)
  expect(glyphsInPlay(getLesson(4)!)).toEqual(['O', 'I', 'E', 'A'])
})
