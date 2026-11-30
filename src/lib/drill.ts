import type { Letter } from '../glyphs/glyphs'
import { seededRng, type Rng } from './rng'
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

const WARMUP = 6
const TARGETS_FIRST = 3
const MAX_PRIOR_SHARE = 0.6
const CONTRAST_WEIGHT = 3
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
}

/**
 * Builds a drill that goes from easy to hard: it opens with the newest glyphs, then mixes
 * in earlier ones more and more, moving from recently learned glyphs to the oldest.
 * The first few prompts come from `seed`, so they're the same every visit; the rest use `rng`.
 */
export function createDrill(plan: DrillPlan, seed: number, rng: Rng, length = 16): DrillState {
  const size = Math.max(length, plan.targets.length)
  const warmup = seededRng(seed)
  const queue: Letter[] = []
  for (let k = 0; k < size; k++) {
    const r = k < WARMUP ? warmup : rng
    const f = size > 1 ? k / (size - 1) : 0
    // When each target can only appear once (lesson 17), never repeat a letter.
    const onceEach = plan.targets.length >= size
    const bad = (l: Letter) => isTriple(queue, l) || (onceEach && queue.includes(l))
    let letter = onceEach ? pickByRecency(plan.targets.filter((l) => !queue.includes(l)), f, [], r) : pickAt(plan, k, f, r)
    for (let tries = 0; tries < 20 && bad(letter); tries++) letter = pickAt(plan, k, f, r)
    if (isTriple(queue, letter)) {
      // Too few new glyphs to avoid a run of three: fall back to an earlier glyph.
      const priorOk = plan.prior.filter((l) => !isTriple(queue, l))
      const anyOk = [...plan.targets, ...plan.prior].filter((l) => !isTriple(queue, l))
      if (priorOk.length) letter = pickByRecency(priorOk, f, plan.contrast, r)
      else if (anyOk.length) letter = anyOk[0]
    }
    queue.push(letter)
  }
  ensureCoverage(queue, plan.targets, size)
  return { queue, index: 0, tally: {}, lastMiss: null, requeued: 0 }
}

/** Opening prompts that are always new glyphs (two for a single glyph, so it never triples). */
function targetsFirst(plan: DrillPlan): number {
  return Math.min(TARGETS_FIRST, 2 * plan.targets.length)
}

function pickAt(plan: DrillPlan, k: number, f: number, rng: Rng): Letter {
  if (plan.review) return pickByRecency(plan.targets, f, [], rng)
  const usePrior = plan.prior.length > 0 && k >= targetsFirst(plan) && rng() < MAX_PRIOR_SHARE * f
  if (usePrior) return pickByRecency(plan.prior, f, plan.contrast, rng)
  return plan.targets[Math.floor(rng() * plan.targets.length)]
}

/** Picks from a newest-first list, centred on newer letters early (f near 0) and older ones late. */
function pickByRecency(pool: Letter[], f: number, boosted: Letter[], rng: Rng): Letter {
  const center = f * (pool.length - 1)
  const spread = Math.max(1, pool.length / 2)
  const weights = pool.map(
    (l, i) => Math.max(0.15, 1 - Math.abs(i - center) / spread) * (boosted.includes(l) ? CONTRAST_WEIGHT : 1),
  )
  let r = rng() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i]
    if (r < 0) return pool[i]
  }
  return pool[pool.length - 1]
}

function isTriple(queue: Letter[], letter: Letter, at = queue.length): boolean {
  return (
    (queue[at - 1] === letter && queue[at - 2] === letter) ||
    (queue[at - 1] === letter && queue[at + 1] === letter) ||
    (queue[at + 1] === letter && queue[at + 2] === letter)
  )
}

/** Makes sure each target shows up enough by replacing the most over-represented letters. */
function ensureCoverage(queue: Letter[], targets: Letter[], size: number) {
  const need = Math.min(2, Math.floor(size / targets.length))
  const count = (l: Letter) => queue.filter((q) => q === l).length
  for (const target of targets) {
    while (count(target) < need) {
      const spot = queue
        .map((l, i) => ({ i, surplus: count(l) - (targets.includes(l) ? need : 0) }))
        .filter(({ i, surplus }) => surplus > 0 && i >= WARMUP && !isTriple(withHole(queue, i), target, i))
        .sort((a, b) => b.surplus - a.surplus)[0]
      if (!spot) break
      queue[spot.i] = target
    }
  }
}

function withHole(queue: Letter[], i: number): Letter[] {
  const copy = [...queue]
  copy[i] = undefined as unknown as Letter
  return copy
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
  if (requeued < MAX_REQUEUES) {
    queue.splice(Math.min(state.index + 1 + REQUEUE_GAP, queue.length), 0, letter)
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
