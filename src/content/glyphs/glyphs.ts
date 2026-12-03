import { CUSTOM_SVG } from './custom'
import { TABLER_SVG } from './tabler.generated'

export const LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
] as const

export type Letter = (typeof LETTERS)[number]

export interface GlyphDef {
  letter: Letter
  name: string
  /** Inner markup of a 24x24 stroked SVG. */
  svg: string
}

const NAMES: Record<Letter, string> = {
  A: 'victory hand',
  B: 'ok hand',
  C: 'thumbs up',
  D: 'thumbs down',
  E: 'pointing left',
  F: 'pointing right',
  G: 'pointing up',
  H: 'pointing down',
  I: 'raised hand',
  J: 'smile',
  K: 'neutral face',
  L: 'frown',
  M: 'bomb',
  N: 'skull',
  O: 'white flag',
  P: 'pennant',
  Q: 'airplane',
  R: 'sun',
  S: 'droplet',
  T: 'snowflake',
  U: 'cross',
  V: 'shadowed cross',
  W: 'celtic cross',
  X: 'maltese cross',
  Y: 'six-pointed star',
  Z: 'star and crescent',
}

const SVG: Record<Letter, string> = { ...TABLER_SVG, ...CUSTOM_SVG }

export const GLYPHS = Object.fromEntries(
  LETTERS.map((letter) => [letter, { letter, name: NAMES[letter], svg: SVG[letter] }]),
) as Record<Letter, GlyphDef>

export function isLetter(ch: string): ch is Letter {
  return ch.length === 1 && ch >= 'A' && ch <= 'Z'
}
