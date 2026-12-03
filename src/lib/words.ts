import { WORDS } from '../content/words'
import type { Letter } from '../content/glyphs/glyphs'
import type { Rng } from './rng'

/**
 * Random words that each contain at least one target letter (falling back to the whole list
 * if none do). Never repeats a word back to back.
 */
export function pickWords(
  targets: ReadonlySet<Letter>,
  count: number,
  rng: Rng,
  words: readonly string[] = WORDS,
): string[] {
  const matching = words.filter((w) => [...w].some((c) => targets.has(c as Letter)))
  const pool = matching.length ? matching : words
  const pick = () => pool[Math.floor(rng() * pool.length)]
  const out: string[] = []
  while (out.length < count) {
    let word = pick()
    for (let tries = 0; word === out[out.length - 1] && tries < 10; tries++) word = pick()
    out.push(word)
  }
  return out
}
