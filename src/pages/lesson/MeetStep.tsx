import DingsText from '../../components/DingsText'
import type { Lesson } from '../../course/types'
import { TRICKS } from '../../course/tricks'
import Glyph from '../../glyphs/Glyph'
import { GLYPHS, type Letter } from '../../glyphs/glyphs'
import { toSegments } from '../../lib/dings'
import { useKey } from '../../lib/useKey'

interface Props {
  lesson: Lesson
  onDone: () => void
}

export default function MeetStep({ lesson, onDone }: Props) {
  useKey('Enter', onDone)
  const targets = new Set(lesson.targets)

  return (
    <section className="meet">
      {lesson.review ? (
        <>
          <p className="step-intro">a quick look at everything in this review</p>
          <div className="recap-grid">
            {lesson.targets.map((l) => (
              <div key={l} className="recap-cell">
                <Glyph letter={l} size={40} />
                <span>{l}</span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="step-intro">meet the new {lesson.targets.length === 1 ? 'glyph' : 'glyphs'}</p>
          <div className="meet-cards">
            {lesson.targets.map((l) => (
              <GlyphCard key={l} letter={l} />
            ))}
          </div>
          {lesson.contrast.length > 0 && (
            <div className="contrast">
              <p className="step-intro">you know this one — spot the difference</p>
              <div className="meet-cards small">
                {lesson.contrast.map((l) => (
                  <GlyphCard key={l} letter={l} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
      <div className="anchors">
        {lesson.anchorWords.map((w) => (
          <DingsText key={w} segments={toSegments(w, targets)} />
        ))}
      </div>
      <button type="button" className="primary-button" onClick={onDone}>
        continue ↵
      </button>
    </section>
  )
}

function GlyphCard({ letter }: { letter: Letter }) {
  return (
    <figure className="glyph-card">
      <Glyph letter={letter} size={96} label={GLYPHS[letter].name} />
      <figcaption>
        <strong>{letter}</strong>
        <span>{GLYPHS[letter].name}</span>
        <em>{TRICKS[letter]}</em>
      </figcaption>
    </figure>
  )
}
