import { useState } from 'react'
import { Link } from 'react-router'
import GlyphText from '../components/GlyphText'
import Glyph from '../components/Glyph'
import { GLYPHS, LETTERS } from '../content/glyphs/glyphs'
import { toSegments } from '../lib/segments'
import { loadProgress, nextLessonId } from '../lib/progress'
import { usePageTitle } from '../lib/usePageTitle'
import { COPY } from '../content/copy'

const { title: TITLE, lede, alphabetLabel, modes } = COPY.landing

/** What the site is, for someone who was just sent the link. */
export default function Landing() {
  usePageTitle(null)
  const [hovered, setHovered] = useState(false)
  const [pinned, setPinned] = useState(false)
  const progress = loadProgress()
  const next = nextLessonId(progress)
  const showGlyphs = hovered || pinned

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
          <span className={showGlyphs ? 'headline-english hidden' : 'headline-english'} aria-hidden="true">
            {TITLE}
          </span>
          <span className={showGlyphs ? 'headline-glyphs' : 'headline-glyphs hidden'} aria-hidden="true">
            <GlyphText segments={toSegments(TITLE, new Set(LETTERS))} />
          </span>
        </button>
      </h1>
      <p className="landing-lede">{lede}</p>

      <ul className="landing-alphabet" aria-label={alphabetLabel}>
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
        {modes.map(({ to, name, blurb }) => (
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
