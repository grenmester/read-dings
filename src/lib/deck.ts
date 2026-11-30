import type { Letter } from '../glyphs/glyphs'
import { shuffle, type Rng } from './rng'

export interface DeckStats {
  answered: number
  right: number
  streak: number
}

/** An endless deck of glyph cards: misses come back soon, right answers go to the back. */
export interface Deck {
  /** Each letter exactly once; the first is the current card. */
  queue: Letter[]
  stats: DeckStats
  rng: Rng
}

const MISS_GAP = 3

export function createDeck(letters: readonly Letter[], rng: Rng): Deck {
  return { queue: shuffle(letters, rng), stats: { answered: 0, right: 0, streak: 0 }, rng }
}

export function currentCard(deck: Deck): Letter {
  return deck.queue[0]
}

export function answerCard(deck: Deck, input: string): { deck: Deck; correct: boolean } {
  const [card, ...rest] = deck.queue
  const correct = input.toUpperCase() === card
  // Right answers land somewhere in the back half so the order doesn't settle into a loop.
  const backHalf = Math.ceil(rest.length / 2)
  const at = correct
    ? backHalf + Math.floor(deck.rng() * (rest.length - backHalf + 1))
    : Math.min(MISS_GAP, rest.length)
  const queue = [...rest.slice(0, at), card, ...rest.slice(at)]
  const { answered, right, streak } = deck.stats
  return {
    deck: {
      ...deck,
      queue: rest.length ? queue : [card],
      stats: { answered: answered + 1, right: right + (correct ? 1 : 0), streak: correct ? streak + 1 : 0 },
    },
    correct,
  }
}
