import { useState } from 'react'
import GlyphText from '../../components/GlyphText'
import { GlyphCard, GlyphGrid } from '../../components/GlyphCard'
import type { Lesson } from '../../content/types'
import { blurAfterClick } from '../../lib/browser'
import { toSegments } from '../../lib/segments'
import { loadProgress, markComplete, markIncomplete } from '../../lib/progress'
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
          <GlyphGrid letters={lesson.targets} />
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
          <GlyphText key={w} segments={toSegments(w, targets)} />
        ))}
      </div>
      <button type="button" className="primary-button" onClick={onDone}>
        continue ↵
      </button>
      <ProgressControls lessonId={lesson.id} onProgress={onProgress} />
    </section>
  )
}

/** Lets people fix a lesson's progress by hand, e.g. on a new device or to skip ahead. */
function ProgressControls({ lessonId, onProgress }: { lessonId: number; onProgress: () => void }) {
  const [done, setDone] = useState(() => loadProgress().completed.includes(lessonId))
  const update = (next: number[]) => {
    setDone(next.includes(lessonId))
    onProgress()
  }

  return (
    <div className="progress-controls">
      {done ? (
        <button type="button" className="text-button" onClick={(e) => (blurAfterClick(e), update(markIncomplete(lessonId).completed))}>
          mark not complete
        </button>
      ) : (
        <button type="button" className="text-button" onClick={(e) => (blurAfterClick(e), update(markComplete(lessonId).completed))}>
          mark lesson complete
        </button>
      )}
    </div>
  )
}
