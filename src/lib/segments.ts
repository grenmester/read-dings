import { isLetter, type Letter } from '../content/glyphs/glyphs'

export type Segment = { kind: 'glyph'; letter: Letter } | { kind: 'text'; char: string }

/** Splits text into one segment per character; only target letters become glyphs. */
export function toSegments(text: string, targets: ReadonlySet<Letter>): Segment[] {
  return [...text.toUpperCase()].map((char) =>
    isLetter(char) && targets.has(char) ? { kind: 'glyph', letter: char } : { kind: 'text', char },
  )
}

/** The targets plus the newest `f` share of earlier letters (`prior` is newest first). */
export function rampGlyphs(targets: readonly Letter[], prior: readonly Letter[], f: number): Set<Letter> {
  return new Set([...targets, ...prior.slice(0, Math.round(f * prior.length))])
}

/**
 * Segments for a stream of words where earlier letters join gradually: the first `warm` words
 * show only targets as glyphs, and by the last word every earlier letter is a glyph.
 */
export function rampSegments(
  words: readonly string[],
  targets: readonly Letter[],
  prior: readonly Letter[],
  warm = 3,
): Segment[] {
  const last = words.length - 1
  return words.flatMap((word, w) => {
    const f = last > warm ? Math.max(0, (w - warm + 1) / (last - warm + 1)) : w === last ? 1 : 0
    const segs = toSegments(word, rampGlyphs(targets, prior, f))
    return w < last ? [...segs, { kind: 'text' as const, char: ' ' }] : segs
  })
}
