import { TRICKS } from '../content/tricks'
import Glyph from './Glyph'
import { GLYPHS, type Letter } from '../content/glyphs/glyphs'

/** A glyph with its letter and memory trick (and, optionally, the picture's name). */
export function GlyphCard({ letter, size = 96, showName = true }: { letter: Letter; size?: number; showName?: boolean }) {
  return (
    <figure className="glyph-card">
      <Glyph letter={letter} size={size} label={GLYPHS[letter].name} />
      <figcaption>
        <strong>{letter}</strong>
        {showName && <span>{GLYPHS[letter].name}</span>}
        <em>{TRICKS[letter]}</em>
      </figcaption>
    </figure>
  )
}

/** A compact grid of glyphs with their letters, for reviewing many at once. */
export function GlyphGrid({ letters }: { letters: readonly Letter[] }) {
  return (
    <div className="recap-grid">
      {letters.map((l) => (
        <div key={l} className="recap-cell">
          <Glyph letter={l} size={40} />
          <span>{l}</span>
        </div>
      ))}
    </div>
  )
}
