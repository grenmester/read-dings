import { describe, expect, test } from 'vitest'
import { COURSE, drillPlan, getLesson, hasDrill } from '../course/course'
import type { Letter } from '../glyphs/glyphs'
import { answerDrill, createDrill, isDrillDone } from './drill'
import { seededRng } from './rng'

const plan = (id: number) => drillPlan(getLesson(id)!)
const SEEDS = [...Array(20)].map((_, i) => i + 1)

test.each(COURSE.filter(hasDrill).map((l) => l.id))('lesson %i warm-up is the same every visit', (id) => {
  const warmups = new Set(SEEDS.map((seed) => createDrill(plan(id), id, seededRng(seed)).queue.slice(0, 6).join('')))
  expect(warmups.size).toBe(1)
})

test('the warm-up is the same every visit; the rest varies', () => {
  const a = createDrill(plan(2), 2, seededRng(1)).queue
  const b = createDrill(plan(2), 2, seededRng(99)).queue
  expect(a.slice(0, 6)).toEqual(b.slice(0, 6))
  expect(a).not.toEqual(b)
})

test.each([
  [2, 2],
  [9, 3],
  [15, 3],
])('lesson %i starts with %i new glyphs', (id, opening) => {
  const targets = new Set<Letter>(getLesson(id)!.targets)
  for (const seed of SEEDS) {
    for (const l of createDrill(plan(id), id, seededRng(seed)).queue.slice(0, opening)) expect(targets.has(l)).toBe(true)
  }
})

test('earlier glyphs show up more toward the end (lesson 2)', () => {
  let first = 0
  let second = 0
  for (const seed of SEEDS) {
    const q = createDrill(plan(2), 2, seededRng(seed)).queue
    const half = q.length / 2
    first += q.slice(0, half).filter((l) => l === 'A').length
    second += q.slice(half).filter((l) => l === 'A').length
  }
  expect(second).toBeGreaterThan(first)
})

test('older glyphs come later than recent ones (lesson 15)', () => {
  const p = plan(15)
  const age = (l: Letter) => p.prior.indexOf(l)
  const firstAges: number[] = []
  const secondAges: number[] = []
  for (const seed of SEEDS) {
    const q = createDrill(p, 15, seededRng(seed)).queue
    q.forEach((l, i) => {
      if (age(l) < 0) return
      ;(i < q.length / 2 ? firstAges : secondAges).push(age(l))
    })
  }
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(xs.length, 1)
  expect(mean(secondAges)).toBeGreaterThan(mean(firstAges))
})

describe.each(COURSE.filter(hasDrill).map((l) => l.id))('lesson %i drill', (id) => {
  test('never shows a glyph three times in a row', () => {
    for (const seed of SEEDS.slice(0, 10)) {
      const q = createDrill(plan(id), id, seededRng(seed)).queue
      q.slice(2).forEach((l, i) => expect(l === q[i] && l === q[i + 1]).toBe(false))
    }
  })
})

test('every target appears at least twice when there is room', () => {
  for (const id of [8, 15]) {
    for (const seed of SEEDS) {
      const q = createDrill(plan(id), id, seededRng(seed)).queue
      for (const t of getLesson(id)!.targets) expect(q.filter((l) => l === t).length).toBeGreaterThanOrEqual(2)
    }
  }
})

test('lesson 17 drills every letter once', () => {
  const q = createDrill(plan(17), 17, seededRng(3)).queue
  expect(q).toHaveLength(26)
  expect(new Set(q).size).toBe(26)
})

test('a miss is re-queued and tallied; answers are case-insensitive', () => {
  let d = createDrill(plan(8), 8, seededRng(3))
  const first = d.queue[0]
  const len = d.queue.length
  d = answerDrill(d, '?')
  expect(d.tally[first]).toEqual({ right: 0, wrong: 1 })
  expect(d.queue.length).toBe(len + 1)
  expect(d.lastMiss).toBe(first)
  d = answerDrill(d, first.toLowerCase())
  const next = d.queue[d.index]
  d = answerDrill(d, next.toLowerCase())
  expect(d.lastMiss).toBeNull()
  expect(d.tally[next]?.right).toBe(1)
})

test('a miss stays on the glyph until the right letter is typed', () => {
  let d = createDrill(plan(8), 8, seededRng(3))
  const first = d.queue[0]
  d = answerDrill(d, '?')
  expect(d.index).toBe(0)
  const stuck = d
  d = answerDrill(d, '!')
  expect(d).toBe(stuck)
  d = answerDrill(d, first)
  expect(d.index).toBe(1)
  expect(d.lastMiss).toBeNull()
  expect(d.tally[first]).toEqual({ right: 0, wrong: 1 })
})

test('re-queues are capped at 8 extra prompts', () => {
  let d = createDrill(plan(8), 8, seededRng(4))
  while (!isDrillDone(d)) {
    d = answerDrill(d, '?')
    d = answerDrill(d, d.queue[d.index])
  }
  expect(d.queue.length).toBe(16 + 8)
  const counts = Object.values(d.tally)
  expect(counts.reduce((n, c) => n + c.right, 0)).toBe(0)
  expect(counts.reduce((n, c) => n + c.wrong, 0)).toBe(24)
})
