import { useState, type MouseEvent } from 'react'
import DingsText from '../../components/DingsText'
import type { Lesson } from '../../course/types'
import { TRICKS } from '../../course/tricks'
import Glyph from '../../glyphs/Glyph'
import { GLYPHS, type Letter } from '../../glyphs/glyphs'
import { toSegments } from '../../lib/dings'
import { loadProgress, markComplete, markIncomplete, resetProgress } from '../../lib/progress'
import { useKey } from '../../lib/useKey'

interface Props {
  lesson: Lesson
  onDone: () => void
  onProgress: () => void
}

export default function MeetStep({ lesson, onDone, onProgress }: Props) {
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
      <ProgressControls lessonId={lesson.id} onProgress={onProgress} />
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

/** Lets people fix their progress by hand, e.g. on a new device or to skip ahead. */
function ProgressControls({ lessonId, onProgress }: { lessonId: number; onProgress: () => void }) {
  const [done, setDone] = useState(() => loadProgress().completed.includes(lessonId))
  const [confirming, setConfirming] = useState(false)
  const update = (next: number[]) => {
    setDone(next.includes(lessonId))
    onProgress()
  }
  // After a mouse click, drop focus so a later Enter means "continue", not "click this again".
  const noBlur = (e: MouseEvent<HTMLButtonElement>) => e.detail > 0 && e.currentTarget.blur()

  return (
    <div className="progress-controls">
      {done ? (
        <button type="button" className="text-button" onClick={(e) => (noBlur(e), update(markIncomplete(lessonId).completed))}>
          mark not complete
        </button>
      ) : (
        <button type="button" className="text-button" onClick={(e) => (noBlur(e), update(markComplete(lessonId).completed))}>
          mark lesson complete
        </button>
      )}
      {confirming ? (
        <span className="confirm">
          reset all progress?
          <button
            type="button"
            className="text-button danger"
            onClick={(e) => {
              noBlur(e)
              update(resetProgress().completed)
              setConfirming(false)
            }}
          >
            yes, reset
          </button>
          <button type="button" className="text-button" onClick={(e) => (noBlur(e), setConfirming(false))}>
            cancel
          </button>
        </span>
      ) : (
        <button type="button" className="text-button" onClick={(e) => (noBlur(e), setConfirming(true))}>
          reset all progress
        </button>
      )}
    </div>
  )
}
