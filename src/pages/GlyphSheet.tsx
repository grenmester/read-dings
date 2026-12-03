import Glyph from '../components/Glyph'
import { GLYPHS, LETTERS } from '../content/glyphs/glyphs'

/** Dev-only reference sheet for checking glyph drawings side by side. */
export default function GlyphSheet() {
  return (
    <div className="glyph-sheet">
      {LETTERS.map((l) => (
        <figure key={l}>
          <Glyph letter={l} size={64} />
          <Glyph letter={l} size={24} />
          <figcaption>
            {l} · {GLYPHS[l].name}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
