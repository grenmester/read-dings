import { useState } from 'react'
import { Link } from 'react-router'
import DingsText from '../components/DingsText'
import { COURSE } from '../course/course'
import Glyph from '../glyphs/Glyph'
import { LETTERS } from '../glyphs/glyphs'
import { toSegments } from '../lib/dings'
import { loadProgress, nextLessonId } from '../lib/progress'

const HEADLINE = 'LEARN TO READ'
const SECTIONS = [...new Set(COURSE.map((l) => l.section))]

export default function Home() {
  const [hovered, setHovered] = useState(false)
  const [pinned, setPinned] = useState(false)
  const progress = loadProgress()
  const done = new Set(progress.completed)
  const next = nextLessonId(progress)

  return (
    <div className="home">
      <h1 className="sr-only">read-dings</h1>
      <button
        type="button"
        className="headline"
        aria-label={HEADLINE}
        aria-pressed={pinned}
        onClick={() => setPinned((p) => !p)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {hovered || pinned ? HEADLINE : <DingsText segments={toSegments(HEADLINE, new Set(LETTERS))} />}
      </button>
      <p className="tagline">learn to read dings, one glyph at a time</p>

      <Link to={`/learn/${next}`} className="primary-button">
        {done.size === 0 ? 'start lesson 1' : `continue lesson ${next}`} →
      </Link>

      <div className="lesson-list">
        {SECTIONS.map((section) => (
          <section key={section}>
            <h2>{section}</h2>
            <ul>
              {COURSE.filter((l) => l.section === section).map((lesson) => {
                const complete = done.has(lesson.id)
                return (
                  <li key={lesson.id}>
                    <Link
                      to={`/learn/${lesson.id}`}
                      className={complete ? 'lesson-link done' : 'lesson-link'}
                      aria-label={`lesson ${lesson.id}: ${lesson.title}${complete ? ' (done)' : ''}`}
                    >
                      <span className="lesson-num">{complete ? '✓' : lesson.id}</span>
                      {lesson.review ? (
                        <span className="lesson-title">{lesson.title}</span>
                      ) : (
                        <span className="lesson-glyphs">
                          {lesson.targets.map((l) => (
                            <Glyph key={l} letter={l} />
                          ))}
                        </span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
