import type { Letter } from '../glyphs/glyphs'
import { shuffle, type Rng } from './rng'
import type { GlyphTally } from './typing'

export interface DrillState {
  queue: Letter[]
  index: number
  tally: GlyphTally
  lastMiss: Letter | null
  /** Prompts added by re-queueing misses so far. */
  requeued: number
}

const PRIOR_SHARE = 0.25
const REQUEUE_GAP = 3
const MAX_REQUEUES = 8

/**
 * Builds a drill of about `length` prompts: mostly targets, plus some prior letters for review.
 * Every target appears at least twice when there's room (big review lessons get once each).
 */
export function createDrill(targets: Letter[], prior: Letter[], rng: Rng, length = 16): DrillState {
  const size = Math.max(length, targets.length)
  const priorCount = prior.length ? Math.round(size * PRIOR_SHARE) : 0
  const targetCount = size - priorCount
  const order = shuffle(targets, rng)
  const picks: Letter[] = []
  for (let i = 0; i < targetCount; i++) picks.push(order[i % order.length])
  for (let i = 0; i < priorCount; i++) picks.push(prior[Math.floor(rng() * prior.length)])
  return { queue: spreadOut(picks, rng), index: 0, tally: {}, lastMiss: null, requeued: 0 }
}

/**
 * Orders the picks so no letter appears twice in a row where possible: always take one of the
 * most-remaining letters that differs from the last one (ties broken at random).
 */
function spreadOut(picks: Letter[], rng: Rng): Letter[] {
  const left = new Map<Letter, number>()
  for (const l of picks) left.set(l, (left.get(l) ?? 0) + 1)
  const out: Letter[] = []
  while (out.length < picks.length) {
    const last = out[out.length - 1]
    const open = [...left].filter(([l, n]) => n > 0 && l !== last)
    const pool = open.length ? open : [...left].filter(([, n]) => n > 0)
    const most = Math.max(...pool.map(([, n]) => n))
    const best = pool.filter(([, n]) => n === most).map(([l]) => l)
    const letter = best[Math.floor(rng() * best.length)]
    left.set(letter, left.get(letter)! - 1)
    out.push(letter)
  }
  return out
}

export function answerDrill(state: DrillState, input: string): DrillState {
  const letter = state.queue[state.index]
  const right = input.toUpperCase() === letter
  const prev = state.tally[letter] ?? { right: 0, wrong: 0 }
  const tally = {
    ...state.tally,
    [letter]: right ? { ...prev, right: prev.right + 1 } : { ...prev, wrong: prev.wrong + 1 },
  }
  const queue = [...state.queue]
  let requeued = state.requeued
  if (!right && requeued < MAX_REQUEUES) {
    queue.splice(Math.min(state.index + 1 + REQUEUE_GAP, queue.length), 0, letter)
    requeued++
  }
  return { queue, index: state.index + 1, tally, lastMiss: right ? null : letter, requeued }
}

export function isDrillDone(state: DrillState): boolean {
  return state.index >= state.queue.length
}
