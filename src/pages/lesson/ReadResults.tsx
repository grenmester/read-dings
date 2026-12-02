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

/** Below this share of glyphs right first try, the results suggest practice before moving on. */
export const PRACTICE_THRESHOLD = 0.9

interface Props {
  lesson: Lesson
  /** This reading's glyphs: right means typed right on the first try. */
  readTally: GlyphTally
  /** Everything from this visit (drill and reading), for "worth another look". */
  tally: GlyphTally
  onPractice: () => void
  onProgress: () => void
}

/** Letters taught by finished lessons, counting this one. */
function learnedCount(lesson: Lesson): number {
  const ids = new Set([...loadProgress().completed, lesson.id])
  return new Set([...ids].flatMap((id) => getLesson(id)?.targets ?? [])).size
}

export default function ReadResults({ lesson, readTally, tally, onPractice, onProgress }: Props) {
  const navigate = useNavigate()
  const isLast = lesson.id === COURSE[COURSE.length - 1].id
  const nextHref = isLast ? '/learn' : `/learn/${lesson.id + 1}`
  const counts = Object.values(readTally)
  const right = counts.reduce((n, c) => n + c.right, 0)
  const total = counts.reduce((n, c) => n + c.right + c.wrong, 0)
  const score = total ? right / total : 1
  const suggestPractice = score < PRACTICE_THRESHOLD

  useEffect(() => {
    markComplete(lesson.id)
    onProgress()
  }, [lesson.id, onProgress])
  useKey('Enter', () => (suggestPractice ? onPractice() : navigate(nextHref)))

  const missed = (Object.entries(tally) as [Letter, { wrong: number }][])
    .filter(([, { wrong }]) => wrong > 0)
    .map(([letter]) => letter)
    .sort()

  const practice = (
    <button type="button" className={suggestPractice ? 'primary-button' : 'secondary-button'} onClick={onPractice}>
      practice{suggestPractice ? ' ↵' : ''}
    </button>
  )
  const next = (
    <Link to={nextHref} className={suggestPractice ? 'secondary-button' : 'primary-button'}>
      {isLast ? 'back to lessons' : 'next lesson'}
      {suggestPractice ? '' : ' ↵'}
    </Link>
  )

  return (
    <section className="done">
      <h2>lesson complete</h2>
      <p className="results-line">{Math.round(score * 100)}% of glyphs right first try</p>
      {suggestPractice && <p className="step-intro">worth a practice round before moving on</p>}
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
        {suggestPractice ? (
          <>
            {next}
            {practice}
          </>
        ) : (
          <>
            {practice}
            {next}
          </>
        )}
      </div>
    </section>
  )
}
