import { useState } from 'react'
import { Link } from 'react-router'
import DingsText from '../components/DingsText'
import Glyph from '../glyphs/Glyph'
import { GLYPHS, LETTERS } from '../glyphs/glyphs'
import { toSegments } from '../lib/dings'
import { loadProgress, nextLessonId } from '../lib/progress'
import { usePageTitle } from '../lib/usePageTitle'

const TITLE = 'learn to read dings'

const MODES = [
  ['/learn', 'learn', '17 short lessons with memory tricks, a few glyphs at a time'],
  ['/flashcards', 'flashcards', 'see a glyph, type its letter'],
  ['/draw', 'draw', 'draw a glyph from memory, then check it'],
  ['/type', 'type', 'a typing test in dings; challenge friends to beat your score'],
  ['/convert', 'convert', 'turn a message into a dings image to send'],
] as const

/** What the site is, for someone who was just sent the link. */
export default function Landing() {
  usePageTitle(null)
  const [hovered, setHovered] = useState(false)
  const [pinned, setPinned] = useState(false)
  const progress = loadProgress()
  const next = nextLessonId(progress)
  const dings = hovered || pinned

  return (
    <div className="landing">
      <h1 className="landing-title" aria-label={TITLE}>
        <button
          type="button"
          className="headline"
          aria-label={TITLE}
          aria-pressed={pinned}
          onClick={() => setPinned((p) => !p)}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {/* Both versions sit in the same grid cell, so swapping them never changes the size. */}
          <span className={dings ? 'headline-english hidden' : 'headline-english'} aria-hidden="true">
            {TITLE}
          </span>
          <span className={dings ? 'headline-glyphs' : 'headline-glyphs hidden'} aria-hidden="true">
            <DingsText segments={toSegments(TITLE, new Set(LETTERS))} />
          </span>
        </button>
      </h1>
      <p className="landing-lede">
        dings is the picture alphabet from the classic symbol fonts on old computers: type a letter and you get a
        little picture instead. read-dings teaches you to read it at a glance, then lets you race friends and send
        secret messages.
      </p>

      <ul className="landing-alphabet" aria-label="the dings alphabet">
        {LETTERS.map((l) => (
          <li key={l}>
            <Glyph letter={l} size={30} label={GLYPHS[l].name} />
            <span>{l}</span>
          </li>
        ))}
      </ul>

      <div className="done-actions">
        <Link to={`/learn/${next}`} className="primary-button">
          {progress.completed.length === 0 ? 'start lesson 1' : `continue lesson ${next}`} →
        </Link>
        <Link to="/type" className="secondary-button">
          take the typing test
        </Link>
      </div>

      <ul className="landing-modes" aria-label="what you can do">
        {MODES.map(([to, name, blurb]) => (
          <li key={to}>
            <Link to={to}>
              <strong>{name}</strong>
              <span>{blurb}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
