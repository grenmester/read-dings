import type { ReactNode } from 'react'
import Glyph from '../glyphs/Glyph'
import type { Segment } from '../lib/dings'
import type { CharState } from '../lib/typing'

interface Props {
  segments: Segment[]
  /** Per-segment typing state; omitted for plain display. */
  states?: CharState[]
  /** Index of the segment the caret sits before. */
  caret?: number
  className?: string
}

/**
 * Renders glyphs and letters in equal-width cells so they line up, wrapping only between words.
 */
export default function DingsText({ segments, states, caret, className }: Props) {
  const words: ReactNode[][] = [[]]
  segments.forEach((seg, i) => {
    const classes = ['cell', states?.[i], caret === i && 'caret'].filter(Boolean).join(' ')
    const cell = (
      <span key={i} className={classes}>
        {seg.kind === 'glyph' ? <Glyph letter={seg.letter} /> : seg.char === ' ' ? ' ' : seg.char}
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
    <span className={className ? `dings ${className}` : 'dings'}>
      {words.map((cells, i) => (
        <span key={i} className="word">
          {cells}
          {i === words.length - 1 && end}
        </span>
      ))}
    </span>
  )
}
