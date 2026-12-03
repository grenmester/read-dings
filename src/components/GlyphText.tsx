import type { ReactNode } from 'react'
import Glyph from './Glyph'
import type { Segment } from '../lib/segments'
import type { CharState } from '../lib/typing'

interface Props {
  segments: Segment[]
  /** Per-segment typing state; omitted for plain display. */
  states?: CharState[]
  /** Index of the segment the caret sits before. */
  caret?: number
  /** Per-segment: show the English letter under this glyph. */
  hints?: boolean[]
  /** Index of a segment to flash as a wrong key. */
  flash?: number
  className?: string
}

/**
 * Renders glyphs and letters in equal-width cells so they line up, wrapping only between words.
 */
export default function GlyphText({ segments, states, caret, hints, flash, className }: Props) {
  const words: ReactNode[][] = [[]]
  segments.forEach((seg, i) => {
    const classes = ['cell', states?.[i], caret === i && 'caret', flash === i && 'flash'].filter(Boolean).join(' ')
    const cell = (
      <span key={i} className={classes} data-letter={seg.kind === 'glyph' ? seg.letter : undefined}>
        {seg.kind === 'glyph' ? <Glyph letter={seg.letter} /> : seg.char === ' ' ? '\u00a0' : seg.char}
        {seg.kind === 'glyph' && hints?.[i] && <span className="hint">{seg.letter}</span>}
      </span>
    )
    if (seg.kind === 'text' && seg.char === ' ') {
      words.push([cell], [])
    } else {
      words[words.length - 1].push(cell)
    }
  })
  const end = caret === segments.length ? <span className="cell caret" key="end" /> : null
  return (
    <span className={className ? `glyph-text ${className}` : 'glyph-text'}>
      {words.map((cells, i) => (
        <span key={i} className="word">
          {cells}
          {i === words.length - 1 && end}
        </span>
      ))}
    </span>
  )
}
