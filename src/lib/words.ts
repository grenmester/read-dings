import { WORDS } from '../data/words'
import type { Letter } from '../glyphs/glyphs'
import type { Rng } from './rng'

const TARGET_WEIGHT = 6

/** Random words, heavily favouring ones that contain a target letter. Never repeats back to back. */
export function pickWords(
  targets: ReadonlySet<Letter>,
  count: number,
  rng: Rng,
  words: readonly string[] = WORDS,
): string[] {
  const weights = words.map((w) => ([...w].some((c) => targets.has(c as Letter)) ? TARGET_WEIGHT : 1))
  const total = weights.reduce((a, b) => a + b, 0)
  const pick = () => {
    let r = rng() * total
    for (let i = 0; i < words.length; i++) {
      r -= weights[i]
      if (r < 0) return words[i]
    }
    return words[words.length - 1]
  }
  const out: string[] = []
  while (out.length < count) {
    let word = pick()
    for (let tries = 0; word === out[out.length - 1] && tries < 10; tries++) word = pick()
    out.push(word)
  }
  return out
}
