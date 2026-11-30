import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import { COURSE, getLesson } from '../../course/course'
import type { Lesson } from '../../course/types'
import { TRICKS } from '../../course/tricks'
import Glyph from '../../glyphs/Glyph'
import { GLYPHS, LETTERS, type Letter } from '../../glyphs/glyphs'
import { loadProgress, markComplete } from '../../lib/progress'
import type { GlyphTally } from '../../lib/typing'
import { useKey } from '../../lib/useKey'

interface Props {
  lesson: Lesson
  tally: GlyphTally
}

/** Letters taught by finished lessons, counting this one. */
function learnedCount(lesson: Lesson): number {
  const ids = new Set([...loadProgress().completed, lesson.id])
  return new Set([...ids].flatMap((id) => getLesson(id)?.targets ?? [])).size
}

export default function DoneStep({ lesson, tally }: Props) {
  const navigate = useNavigate()
  const isLast = lesson.id === COURSE[COURSE.length - 1].id
  const nextHref = isLast ? '/' : `/learn/${lesson.id + 1}`

  useEffect(() => {
    markComplete(lesson.id)
  }, [lesson.id])
  useKey('Enter', () => navigate(nextHref))

  const missed = (Object.entries(tally) as [Letter, { wrong: number }][])
    .filter(([, { wrong }]) => wrong > 0)
    .map(([letter]) => letter)
    .sort()

  return (
    <section className="done">
      <h2>lesson complete</h2>
      {lesson.review ? (
        <div className="recap-grid">
          {lesson.targets.map((l) => (
            <div key={l} className="recap-cell">
              <Glyph letter={l} size={40} />
              <span>{l}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="meet-cards">
          {lesson.targets.map((l) => (
            <figure key={l} className="glyph-card">
              <Glyph letter={l} size={72} label={GLYPHS[l].name} />
              <figcaption>
                <strong>{l}</strong>
                <em>{TRICKS[l]}</em>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      <p className="progress-line">
        you can now read {learnedCount(lesson)} of {LETTERS.length} glyphs
      </p>
      {missed.length > 0 && (
        <div className="worth-another-look">
          <p className="step-intro">worth another look</p>
          <ul>
            {missed.map((l) => (
              <li key={l}>
                <Glyph letter={l} size={28} />
                <span>{l}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="done-actions">
        <Link to={`/learn/${lesson.id}/practice`} className="secondary-button">
          practice this lesson
        </Link>
        <Link to={nextHref} className="primary-button">
          {isLast ? 'back to lessons' : 'next lesson'} ↵
        </Link>
      </div>
    </section>
  )
}
