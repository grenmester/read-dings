import { isLetter, type Letter } from '../glyphs/glyphs'

export type Segment = { kind: 'glyph'; letter: Letter } | { kind: 'text'; char: string }

/** Splits text into one segment per character; only target letters become glyphs. */
export function toSegments(text: string, targets: ReadonlySet<Letter>): Segment[] {
  return [...text.toUpperCase()].map((char) =>
    isLetter(char) && targets.has(char) ? { kind: 'glyph', letter: char } : { kind: 'text', char },
  )
}
