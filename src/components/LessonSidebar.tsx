import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { COURSE } from '../course/course'
import { loadProgress } from '../lib/progress'
import { isWide, loadSidebarOpen, saveSidebarOpen } from '../lib/sidebar'

const SECTIONS = [...new Set(COURSE.map((l) => l.section))]

/** "lessons" toggle plus a side panel listing every lesson, for jumping around mid-lesson. */
export default function LessonSidebar({ currentId }: { currentId: number }) {
  const [open, setOpen] = useState(loadSidebarOpen)
  const done = new Set(loadProgress().completed)

  useEffect(() => {
    document.documentElement.classList.toggle('sidebar-open', open)
    return () => document.documentElement.classList.remove('sidebar-open')
  }, [open])

  const set = (next: boolean) => {
    saveSidebarOpen(next)
    setOpen(next)
  }

  return (
    <>
      <button
        type="button"
        className="sidebar-toggle"
        aria-label="lessons"
        aria-expanded={open}
        onClick={(e) => {
          // After a mouse click, drop focus so a later Enter means "continue".
          if (e.detail > 0) e.currentTarget.blur()
          set(!open)
        }}
      >
        ☰ lessons
      </button>
      {open && <div className="sidebar-backdrop" data-testid="sidebar-backdrop" onClick={() => set(false)} />}
      {open && (
        <nav className="lesson-sidebar" aria-label="all lessons">
          <button type="button" className="sidebar-close" aria-label="close lessons" onClick={() => set(false)}>
            ×
          </button>
          {SECTIONS.map((section) => (
            <section key={section}>
              <h2>{section}</h2>
              <ul>
                {COURSE.filter((l) => l.section === section).map((lesson) => (
                  <li key={lesson.id}>
                    <Link
                      to={`/learn/${lesson.id}`}
                      aria-current={lesson.id === currentId ? 'page' : undefined}
                      aria-label={`lesson ${lesson.id}: ${lesson.title}${done.has(lesson.id) ? ' (done)' : ''}`}
                      onClick={() => {
                        // On narrow screens the panel covers the page, so close it (and remember that).
                        if (!isWide()) set(false)
                      }}
                    >
                      <span className="lesson-num">{done.has(lesson.id) ? '✓' : lesson.id}</span>
                      {lesson.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      )}
    </>
  )
}
