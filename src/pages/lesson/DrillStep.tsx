import { useRef, useState, type ChangeEvent } from 'react'
import { drillPlan } from '../../content/course'
import type { Lesson } from '../../content/types'
import Glyph from '../../components/Glyph'
import { GLYPHS } from '../../content/glyphs/glyphs'
import { answerDrill, createDrill, drillLeft, isDrillDone } from '../../lib/drill'
import type { GlyphTally } from '../../lib/typing'
import { useKey } from '../../lib/useKey'

interface Props {
  lesson: Lesson
  onDone: (tally: GlyphTally) => void
  onAgain: (tally: GlyphTally) => void
}

export default function DrillStep({ lesson, onDone, onAgain }: Props) {
  const [drill, setDrill] = useState(() => createDrill(drillPlan(lesson), lesson.id, Math.random))
  const [focused, setFocused] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const done = isDrillDone(drill)

  useKey('Enter', () => {
    if (done) onDone(drill.tally)
  })

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const key = e.target.value.slice(-1)
    if (!key || done) return
    setDrill(answerDrill(drill, key))
  }

  if (done) {
    const counts = Object.values(drill.tally)
    const right = counts.reduce((n, c) => n + c.right, 0)
    const total = counts.reduce((n, c) => n + c.right + c.wrong, 0)
    return (
      <section className="drill-results">
        <p className="results-line">
          {right} of {total} right · {Math.round((right / Math.max(total, 1)) * 100)}%
        </p>
        <div className="done-actions">
          <button type="button" className="secondary-button" onClick={() => onAgain(drill.tally)}>
            drill again
          </button>
          <button type="button" className="primary-button" onClick={() => onDone(drill.tally)}>
            continue ↵
          </button>
        </div>
      </section>
    )
  }

  const shown = drill.queue[drill.index]
  const missed = drill.lastMiss !== null

  return (
    <section className="drill" onClick={() => input.current?.focus()}>
      <p className="step-intro">type the letter for each glyph</p>
      <div className={missed ? 'drill-glyph miss' : 'drill-glyph'} key={drill.index} data-letter={shown ?? undefined}>
        {shown && <Glyph letter={shown} size={128} label={GLYPHS[shown].name} />}
      </div>
      <p className="drill-feedback" aria-live="polite">
        {missed ? `it's ${drill.lastMiss}, type it to continue` : ' '}
      </p>
      <input
        ref={input}
        className="drill-input"
        aria-label="type the letter"
        value=""
        onChange={onChange}
        autoFocus
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      {!focused && <p className="drill-hint">tap here to type</p>}
      <p className="counter">
        {drillLeft(drill)} left
      </p>
    </section>
  )
}
