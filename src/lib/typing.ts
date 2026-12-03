import { isLetter, type Letter } from '../content/glyphs/glyphs'

export type CharState = 'pending' | 'correct' | 'wrong'

export type GlyphTally = Partial<Record<Letter, { right: number; wrong: number }>>

const same = (a: string, b: string) => a.toUpperCase() === b.toUpperCase()

/** One state per expected character, compared case-insensitively. */
export function charStates(expected: string, typed: string): CharState[] {
  return [...expected].map((ch, i) => (i >= typed.length ? 'pending' : same(ch, typed[i]) ? 'correct' : 'wrong'))
}

export function extraCount(expected: string, typed: string): number {
  return Math.max(0, typed.length - expected.length)
}

/** Correct characters over characters typed; extra characters count as wrong. */
export function accuracy(expected: string, typed: string): number {
  const correct = charStates(expected, typed).filter((s) => s === 'correct').length
  return correct / Math.max(typed.length, 1)
}

export function wpm(correctChars: number, ms: number): number {
  if (ms <= 0) return 0
  return Math.round(correctChars / 5 / (ms / 60000))
}

/** Right/wrong counts for typed positions whose expected character is a target letter. */
export function tallyGlyphs(expected: string, typed: string, targets: ReadonlySet<Letter>): GlyphTally {
  const tally: GlyphTally = {}
  const upper = expected.toUpperCase()
  for (let i = 0; i < Math.min(upper.length, typed.length); i++) {
    const ch = upper[i]
    if (!isLetter(ch) || !targets.has(ch)) continue
    const entry = (tally[ch] ??= { right: 0, wrong: 0 })
    if (same(ch, typed[i])) entry.right++
    else entry.wrong++
  }
  return tally
}

export function mergeTallies(a: GlyphTally, b: GlyphTally): GlyphTally {
  const out: GlyphTally = {}
  for (const src of [a, b]) {
    for (const [letter, counts] of Object.entries(src) as [Letter, { right: number; wrong: number }][]) {
      const entry = (out[letter] ??= { right: 0, wrong: 0 })
      entry.right += counts.right
      entry.wrong += counts.wrong
    }
  }
  return out
}

/** For strict typing: a target glyph is right only if typed correctly on the first try. */
export function tallyMisses(expected: string, misses: readonly number[], targets: ReadonlySet<Letter>): GlyphTally {
  const tally: GlyphTally = {}
  const upper = expected.toUpperCase()
  for (let i = 0; i < upper.length; i++) {
    const ch = upper[i]
    if (!isLetter(ch) || !targets.has(ch)) continue
    const entry = (tally[ch] ??= { right: 0, wrong: 0 })
    if (misses[i]) entry.wrong++
    else entry.right++
  }
  return tally
}
