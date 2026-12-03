import type { Letter } from '../content/glyphs/glyphs'
import { shuffle, type Rng } from './rng'

export interface DeckStats {
  answered: number
  right: number
  streak: number
  /** Longest streak this session. */
  best: number
}

/** An endless deck of glyph cards: misses come back soon, right answers go to the back. */
export interface Deck {
  /** Each letter exactly once; the first is the current card. */
  queue: Letter[]
  stats: DeckStats
  /** Set after a wrong typed answer, until the right letter is typed. */
  missed: boolean
  rng: Rng
}

const MISS_GAP = 3

export function createDeck(letters: readonly Letter[], rng: Rng): Deck {
  return { queue: shuffle(letters, rng), stats: { answered: 0, right: 0, streak: 0, best: 0 }, missed: false, rng }
}

export function currentCard(deck: Deck): Letter {
  return deck.queue[0]
}

/** Moves past the current card: right answers land in the back half, misses come back soon. */
function advance(deck: Deck, correct: boolean): Letter[] {
  const [card, ...rest] = deck.queue
  if (!rest.length) return [card]
  // Landing anywhere in the back half keeps the order from settling into a loop.
  const backHalf = Math.ceil(rest.length / 2)
  const at = correct
    ? backHalf + Math.floor(deck.rng() * (rest.length - backHalf + 1))
    : Math.min(MISS_GAP, rest.length)
  return [...rest.slice(0, at), card, ...rest.slice(at)]
}

function scored(stats: DeckStats, correct: boolean): DeckStats {
  const streak = correct ? stats.streak + 1 : 0
  return {
    answered: stats.answered + 1,
    right: stats.right + (correct ? 1 : 0),
    streak,
    best: Math.max(stats.best, streak),
  }
}

/** Self-marked answer (draw): counts it and moves on either way. */
export function markCard(deck: Deck, correct: boolean): Deck {
  return { ...deck, queue: advance(deck, correct), stats: scored(deck.stats, correct), missed: false }
}

/**
 * Typed answer (flashcards). A wrong letter counts as a miss and stays on the card until the
 * right letter is typed; only then does the deck move on.
 */
export function answerCard(deck: Deck, input: string): { deck: Deck; correct: boolean } {
  const correct = input.toUpperCase() === currentCard(deck)
  if (deck.missed) {
    return { deck: correct ? { ...deck, queue: advance(deck, false), missed: false } : deck, correct }
  }
  if (correct) return { deck: markCard(deck, true), correct }
  return { deck: { ...deck, stats: scored(deck.stats, false), missed: true }, correct }
}
