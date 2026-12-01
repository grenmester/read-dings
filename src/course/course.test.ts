import { describe, expect, test } from 'vitest'
import { LETTERS, isLetter } from '../glyphs/glyphs'
import { COURSE, drillLength, getLesson, glyphsInPlay, mixByRecency, priorLetters, targetsByRecency } from './course'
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

test('mixByRecency lists the mixed-in glyphs newest first', () => {
  expect(mixByRecency(getLesson(9)!)).toEqual(['B', 'C', 'D', 'E', 'A'])
})

test.each(COURSE.map((l) => l.id))('lesson %i mixes in only glyphs learned earlier, from its own section', (id) => {
  const lesson = getLesson(id)!
  const prior = new Set(priorLetters(id))
  for (const l of lesson.mix) expect(prior.has(l), l).toBe(true)
  if (lesson.review) expect(lesson.mix).toEqual([])
})

test('sections keep their glyphs to themselves', () => {
  expect(getLesson(8)!.mix).toEqual(['A'])
  expect(getLesson(9)!.mix).toEqual(['A', 'B', 'C', 'D', 'E'])
  expect(getLesson(12)!.mix).toEqual(['O'])
  expect(getLesson(13)!.mix).toEqual(['M', 'N', 'O'])
  expect(getLesson(14)!.mix).toEqual(['M', 'N', 'O', 'P', 'Q', 'U'])
  for (const id of [8, 9, 10]) expect(getLesson(id)!.mix.some((l) => 'OUY'.includes(l))).toBe(false)
  for (const id of [12, 13, 14]) expect(getLesson(id)!.mix).not.toContain('Y')
})

test.each(COURSE.map((l) => l.id))('lesson %i has enough phrases for its reading', (id) => {
  const { reads, review, phrases } = getLesson(id)!
  const easy = review ? 0 : Math.ceil(reads / 2)
  expect(phrases.easy.length).toBeGreaterThanOrEqual(easy)
  expect(phrases.hard.length).toBeGreaterThanOrEqual(reads - easy)
})

test('drill length: 3 per new glyph plus 1 per earlier glyph; reviews 2 per glyph up to 39', () => {
  const len = (id: number) => drillLength(getLesson(id)!)
  expect(len(2)).toBe(4)
  expect(len(8)).toBe(10)
  expect(len(15)).toBe(22)
  expect(len(7)).toBe(12)
  expect(len(16)).toBe(28)
  expect(len(17)).toBe(39)
})

test('targetsByRecency orders review targets newest first', () => {
  expect(targetsByRecency(getLesson(7)!)).toEqual(['Y', 'U', 'O', 'I', 'E', 'A'])
  expect(targetsByRecency(getLesson(9)!)).toEqual(['F', 'G', 'H'])
})

test('glyphsInPlay is the targets then the mix, newest first', () => {
  expect(glyphsInPlay(getLesson(4)!)).toEqual(['O', 'I', 'E', 'A'])
})
