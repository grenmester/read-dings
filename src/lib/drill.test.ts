import { expect, test } from 'vitest'
import { COURSE, drillPlan, getLesson, hasDrill } from '../content/course'
import type { Letter } from '../content/glyphs/glyphs'
import { answerDrill, createDrill, drillLeft, isDrillDone } from './drill'
import { seededRng } from './rng'

const plan = (id: number) => drillPlan(getLesson(id)!)
const SEEDS = [...Array(20)].map((_, i) => i + 1)

const drilled = COURSE.filter(hasDrill).map((l) => l.id)
const queue = (id: number, seed: number) => createDrill(plan(id), id, seededRng(seed)).queue

test.each(drilled)('lesson %i opens with every new glyph once, the same every visit', (id) => {
  const { targets } = getLesson(id)!
  const openings = new Set(SEEDS.map((seed) => queue(id, seed).slice(0, targets.length).join('')))
  expect(openings.size).toBe(1)
  expect(new Set(queue(id, 1).slice(0, targets.length))).toEqual(new Set(targets))
})

test('a single new glyph alternates with earlier ones (lesson 3)', () => {
  for (const seed of SEEDS) expect(queue(3, seed).filter((_, i) => i % 2 === 0)).toEqual(['I', 'I', 'I'])
})

test('the rest of the drill varies', () => {
  expect(queue(10, 1)).not.toEqual(queue(10, 99))
})

test.each(drilled)('lesson %i drill has the planned length and never shows a glyph twice in a row', (id) => {
  for (const seed of SEEDS) {
    const q = queue(id, seed)
    expect(q).toHaveLength(plan(id).length)
    q.slice(1).forEach((l, i) => expect(l, q.join('')).not.toBe(q[i]))
  }
})

test.each(drilled.filter((id) => !getLesson(id)!.review))('lesson %i keeps the new glyphs the main focus', (id) => {
  const targets = new Set<Letter>(getLesson(id)!.targets)
  let fresh = 0
  let total = 0
  for (const seed of SEEDS) {
    const q = queue(id, seed)
    fresh += q.filter((l) => targets.has(l)).length
    total += q.length
  }
  expect(fresh / total).toBeGreaterThanOrEqual(0.5)
})

test('earlier glyphs show up more toward the end (lesson 10)', () => {
  const mix = new Set<Letter>(getLesson(10)!.mix)
  let first = 0
  let second = 0
  for (const seed of SEEDS) {
    const q = queue(10, seed)
    const half = q.length / 2
    first += q.slice(0, half).filter((l) => mix.has(l)).length
    second += q.slice(half).filter((l) => mix.has(l)).length
  }
  expect(second).toBeGreaterThan(first)
})

test('older glyphs come later than recent ones (lesson 15)', () => {
  const p = plan(15)
  const age = (l: Letter) => p.prior.indexOf(l)
  const firstAges: number[] = []
  const secondAges: number[] = []
  for (const seed of SEEDS) {
    const q = queue(15, seed)
    q.forEach((l, i) => {
      if (age(l) < 0) return
      ;(i < q.length / 2 ? firstAges : secondAges).push(age(l))
    })
  }
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(xs.length, 1)
  expect(mean(secondAges)).toBeGreaterThan(mean(firstAges))
})

test('a glyph seen two prompts ago rarely comes straight back (lesson 16)', () => {
  let echoes = 0
  let total = 0
  for (const seed of SEEDS) {
    const q = queue(16, seed)
    for (let i = 2; i < q.length; i++, total++) if (q[i] === q[i - 2]) echoes++
  }
  // Uniform picks among the 13 glyphs that aren't the last one would echo about 7.7% of the time.
  expect(echoes / total).toBeLessThan(0.04)
})

test('lesson 17 drills every letter in its opening', () => {
  const q = queue(17, 3)
  expect(q).toHaveLength(39)
  expect(new Set(q.slice(0, 26)).size).toBe(26)
})

test('drillLeft counts the prompts still to answer, including re-queued misses', () => {
  let d = createDrill(plan(8), 8, seededRng(3))
  expect(drillLeft(d)).toBe(10)
  d = answerDrill(d, d.queue[0])
  expect(drillLeft(d)).toBe(9)
  d = answerDrill(d, '?')
  expect(drillLeft(d)).toBe(10)
})

test.each(drilled)('lesson %i: re-queued misses never land next to the same glyph', (id) => {
  for (const seed of SEEDS.slice(0, 5)) {
    let d = createDrill(plan(id), id, seededRng(seed))
    while (!isDrillDone(d)) {
      d = answerDrill(d, '?')
      d = answerDrill(d, d.queue[d.index])
    }
    d.queue.slice(1).forEach((l, i) => expect(l, d.queue.join('')).not.toBe(d.queue[i]))
  }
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
  expect(d.queue.length).toBe(10 + 8)
  const counts = Object.values(d.tally)
  expect(counts.reduce((n, c) => n + c.right, 0)).toBe(0)
  expect(counts.reduce((n, c) => n + c.wrong, 0)).toBe(18)
})
