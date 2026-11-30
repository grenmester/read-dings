import { expect, test } from 'vitest'
import { answerDrill, createDrill, isDrillDone } from './drill'
import { seededRng } from './rng'

test('single-target drill with no prior letters still works', () => {
  const d = createDrill(['A'], [], seededRng(1))
  expect(d.queue).toHaveLength(16)
  expect(new Set(d.queue)).toEqual(new Set(['A']))
})

test('every target appears at least twice; no immediate repeats', () => {
  const d = createDrill(['B', 'C', 'D'], ['A', 'E'], seededRng(2))
  for (const t of ['B', 'C', 'D'] as const) expect(d.queue.filter((l) => l === t).length).toBeGreaterThanOrEqual(2)
  d.queue.slice(1).forEach((l, i) => expect(l).not.toBe(d.queue[i]))
})

test('prior letters are mixed in at a lower rate', () => {
  const d = createDrill(['B', 'C', 'D'], ['A', 'E', 'I'], seededRng(5))
  const prior = d.queue.filter((l) => 'AEI'.includes(l)).length
  expect(prior).toBeGreaterThan(0)
  expect(prior).toBeLessThan(d.queue.length / 2)
})

test('a miss is re-queued and tallied; answers are case-insensitive', () => {
  let d = createDrill(['B', 'C'], [], seededRng(3))
  const first = d.queue[0]
  const len = d.queue.length
  d = answerDrill(d, 'z')
  expect(d.tally[first]).toEqual({ right: 0, wrong: 1 })
  expect(d.queue.length).toBe(len + 1)
  expect(d.lastMiss).toBe(first)
  const next = d.queue[d.index]
  d = answerDrill(d, next.toLowerCase())
  expect(d.lastMiss).toBeNull()
  expect(d.tally[next]?.right).toBe(1)
})

test('re-queues are capped at 8 extra prompts', () => {
  let d = createDrill(['B', 'C'], [], seededRng(4))
  while (!isDrillDone(d)) d = answerDrill(d, '?')
  expect(d.queue.length).toBeLessThanOrEqual(16 + 8)
})
