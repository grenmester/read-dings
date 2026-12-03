import type { Letter } from '../content/glyphs/glyphs'
import { seededRng, shuffle, type Rng } from './rng'
import type { GlyphTally } from './typing'

export interface DrillState {
  queue: Letter[]
  index: number
  tally: GlyphTally
  /** Set while the current prompt has been missed and still needs the right letter. */
  lastMiss: Letter | null
  /** Prompts added by re-queueing misses so far. */
  requeued: number
}

const MAX_PRIOR_SHARE = 0.5
const CONTRAST_WEIGHT = 2
const UNSEEN_WEIGHT = 1.5
/** Weight for a glyph last shown 2 or 3 prompts ago (1 ago is never allowed). */
const RECENT_WEIGHT: Record<number, number> = { 2: 0.25, 3: 0.6 }
const REQUEUE_GAP = 3
const MAX_REQUEUES = 8

export interface DrillPlan {
  /** New glyphs (for review lessons: all targets, most recently learned first). */
  targets: Letter[]
  /** Earlier glyphs, most recently learned first. Empty for review lessons. */
  prior: Letter[]
  /** Look-alikes worth extra practice. */
  contrast: Letter[]
  review: boolean
  /** Number of prompts before any misses are re-queued. */
  length: number
}

/**
 * Builds a drill that goes from easy to hard. It opens with every new glyph once (in an order
 * that's the same on every visit), then mixes in earlier glyphs more and more, moving from
 * recently learned glyphs to the oldest. A glyph never shows twice in a row, and glyphs shown in
 * the last few prompts are less likely to come back. The opening comes from `seed`, so it's the
 * same every visit; the rest uses `rng`.
 */
export function createDrill(plan: DrillPlan, seed: number, rng: Rng): DrillState {
  const size = Math.max(plan.length, plan.targets.length)
  const queue = shuffle(plan.targets, seededRng(seed))
  for (let k = queue.length; k < size; k++) {
    const f = size > 1 ? k / (size - 1) : 0
    const last = queue[queue.length - 1]
    const fresh = plan.targets.filter((l) => l !== last)
    const prior = plan.prior.filter((l) => l !== last)
    // With a single new glyph, no-repeats already forces every other prompt to be an earlier glyph.
    const ramp = plan.targets.length > 1 && rng() < MAX_PRIOR_SHARE * f
    const usePrior = !plan.review && prior.length > 0 && (fresh.length === 0 || ramp)
    queue.push(usePrior ? pick(prior, plan.prior, f, plan.contrast, queue, rng) : pick(fresh, plan.targets, 0, [], queue, rng))
  }
  return { queue, index: 0, tally: {}, lastMiss: null, requeued: 0 }
}

/**
 * Weighted pick from `pool`. `order` is the full newest-first list: early on (f near 0) newer
 * glyphs are favoured, later on older ones. Recent and unseen glyphs are weighted as above.
 */
function pick(pool: Letter[], order: Letter[], f: number, boosted: Letter[], queue: Letter[], rng: Rng): Letter {
  const center = f * (order.length - 1)
  const spread = Math.max(1, order.length / 2)
  const weights = pool.map((l) => {
    const age = Math.max(0.15, 1 - Math.abs(order.indexOf(l) - center) / spread)
    const ago = queue.length - queue.lastIndexOf(l)
    const recency = queue.includes(l) ? (RECENT_WEIGHT[ago] ?? 1) : UNSEEN_WEIGHT
    return age * recency * (boosted.includes(l) ? CONTRAST_WEIGHT : 1)
  })
  let r = rng() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i]
    if (r < 0) return pool[i]
  }
  return pool[pool.length - 1]
}

/** Where to re-queue a missed glyph: about `REQUEUE_GAP` later, never next to itself. */
function requeueSpot(queue: Letter[], index: number, letter: Letter): number | null {
  const fits = (p: number) => queue[p - 1] !== letter && queue[p] !== letter
  const ideal = Math.min(index + 1 + REQUEUE_GAP, queue.length)
  for (let p = ideal; p <= queue.length; p++) if (fits(p)) return p
  for (let p = ideal - 1; p >= index + 2; p--) if (fits(p)) return p
  return null
}

/**
 * A right answer moves on to the next glyph. A wrong one stays on the same glyph until the
 * right letter is typed; the prompt is tallied as wrong once and its glyph is re-queued.
 */
export function answerDrill(state: DrillState, input: string): DrillState {
  const letter = state.queue[state.index]
  const right = input.toUpperCase() === letter
  const missed = state.lastMiss !== null
  if (right) {
    const tally = missed ? state.tally : bump(state.tally, letter, 'right')
    return { ...state, index: state.index + 1, tally, lastMiss: null }
  }
  if (missed) return state
  const queue = [...state.queue]
  let requeued = state.requeued
  const spot = requeued < MAX_REQUEUES ? requeueSpot(queue, state.index, letter) : null
  if (spot !== null) {
    queue.splice(spot, 0, letter)
    requeued++
  }
  return { ...state, queue, tally: bump(state.tally, letter, 'wrong'), lastMiss: letter, requeued }
}

function bump(tally: GlyphTally, letter: Letter, key: 'right' | 'wrong'): GlyphTally {
  const prev = tally[letter] ?? { right: 0, wrong: 0 }
  return { ...tally, [letter]: { ...prev, [key]: prev[key] + 1 } }
}

export function isDrillDone(state: DrillState): boolean {
  return state.index >= state.queue.length
}

/** Prompts still to answer, counting the current one and any re-queued misses. */
export function drillLeft(state: DrillState): number {
  return state.queue.length - state.index
}
