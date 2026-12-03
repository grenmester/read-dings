import { useState } from 'react'
import { Link } from 'react-router'
import { loadProgress } from '../lib/progress'
import { readJson, writeJson } from '../lib/storage'
import { storageKey } from '../content/site'
import { COPY } from '../content/copy'

const KEY = storageKey('beginner-note')

/** Points brand-new visitors at the lessons; gone after a lesson or a dismissal. */
export default function BeginnerNote() {
  const [hidden, setHidden] = useState(() => readJson(KEY) === true || loadProgress().completed.length > 0)
  if (hidden) return null
  return (
    <p className="beginner-note">
      {COPY.newcomer} <Link to="/learn">Start with the lessons →</Link>
      <button
        type="button"
        aria-label="dismiss"
        onClick={() => {
          writeJson(KEY, true)
          setHidden(true)
        }}
      >
        ×
      </button>
    </p>
  )
}
