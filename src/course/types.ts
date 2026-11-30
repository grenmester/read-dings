import type { Letter } from '../glyphs/glyphs'

export interface Lesson {
  id: number
  section: string
  title: string
  /** Letters shown as glyphs in this lesson. */
  targets: Letter[]
  /** Already-learned look-alikes shown next to the new glyphs on the meet step. */
  contrast: Letter[]
  review: boolean
  anchorWords: string[]
  /** Easy: context gives the glyph away. Hard: you must know the glyph. */
  phrases: { easy: string[]; hard: string[] }
}
