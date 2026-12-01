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
  /** Earlier glyphs mixed into the drill, reading and practice (kept to this section). */
  mix: Letter[]
  /** Phrases in the read step: the first half easy, the rest hard (review lessons: all hard). */
  reads: number
  anchorWords: string[]
  /** Easy: context gives the glyph away. Hard: you must know the glyph. */
  phrases: { easy: string[]; hard: string[] }
}
