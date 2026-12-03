import { useState } from 'react'
import { Link } from 'react-router'
import ResetProgress from '../components/ResetProgress'
import { COURSE } from '../content/course'
import Glyph from '../components/Glyph'
import { loadProgress, nextLessonId } from '../lib/progress'
import { usePageTitle } from '../lib/usePageTitle'
import { COPY } from '../content/copy'

const SECTIONS = [...new Set(COURSE.map((l) => l.section))]

export default function LearnPage() {
  usePageTitle('lessons')
  // Bumped after a reset so the lesson list re-reads progress.
  const [, setVersion] = useState(0)
  const progress = loadProgress()
  const done = new Set(progress.completed)
  const next = nextLessonId(progress)

  return (
    <div className="home">
      <h1 className="mode-title">lessons</h1>
      <p className="tagline">{COPY.intros.learn}</p>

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
      {done.size > 0 && <ResetProgress onReset={() => setVersion((v) => v + 1)} />}
    </div>
  )
}
