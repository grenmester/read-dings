import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import { COURSE } from '../../course/course'
import type { Lesson } from '../../course/types'
import Glyph from '../../glyphs/Glyph'
import type { Letter } from '../../glyphs/glyphs'
import { markComplete } from '../../lib/progress'
import type { GlyphTally } from '../../lib/typing'
import { useKey } from '../../lib/useKey'

interface Props {
  lesson: Lesson
  tally: GlyphTally
}

export default function DoneStep({ lesson, tally }: Props) {
  const navigate = useNavigate()
  const isLast = lesson.id === COURSE[COURSE.length - 1].id
  const nextHref = isLast ? '/' : `/learn/${lesson.id + 1}`

  useEffect(() => {
    markComplete(lesson.id)
  }, [lesson.id])
  useKey('Enter', () => navigate(nextHref))

  const rows = (Object.entries(tally) as [Letter, { right: number; wrong: number }][])
    .map(([letter, { right, wrong }]) => ({ letter, pct: Math.round((right / Math.max(right + wrong, 1)) * 100) }))
    .sort((a, b) => a.pct - b.pct || a.letter.localeCompare(b.letter))

  return (
    <section className="done">
      <h2>lesson complete</h2>
      <ul className="accuracy">
        {rows.map(({ letter, pct }) => (
          <li key={letter} className={pct < 80 ? 'weak' : undefined}>
            <Glyph letter={letter} size={28} />
            <span>{letter}</span>
            <span>{pct}%</span>
          </li>
        ))}
      </ul>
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
