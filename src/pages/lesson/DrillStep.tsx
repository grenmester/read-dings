import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { priorLetters } from '../../course/course'
import type { Lesson } from '../../course/types'
import Glyph from '../../glyphs/Glyph'
import { answerDrill, createDrill, isDrillDone } from '../../lib/drill'
import type { GlyphTally } from '../../lib/typing'

interface Props {
  lesson: Lesson
  onDone: (tally: GlyphTally) => void
}

const MISS_MS = 900

export default function DrillStep({ lesson, onDone }: Props) {
  const [drill, setDrill] = useState(() => createDrill(lesson.targets, priorLetters(lesson.id), Math.random))
  const [showMiss, setShowMiss] = useState(false)
  const [focused, setFocused] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const done = isDrillDone(drill)

  useEffect(() => {
    if (!showMiss) return
    const t = setTimeout(() => setShowMiss(false), MISS_MS)
    return () => clearTimeout(t)
  }, [showMiss])

  useEffect(() => {
    if (done && !showMiss) onDone(drill.tally)
  }, [done, showMiss, drill.tally, onDone])

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const key = e.target.value.slice(-1)
    if (!key || showMiss || done) return
    const next = answerDrill(drill, key)
    setDrill(next)
    if (next.lastMiss) setShowMiss(true)
  }

  const shown = showMiss ? drill.lastMiss : drill.queue[drill.index]

  return (
    <section className="drill" onClick={() => input.current?.focus()}>
      <p className="step-intro">type the letter for each glyph</p>
      <div className={showMiss ? 'drill-glyph miss' : 'drill-glyph'} key={drill.index}>
        {shown && <Glyph letter={shown} size={128} />}
      </div>
      <p className="drill-feedback" aria-live="polite">
        {showMiss && drill.lastMiss ? `it's ${drill.lastMiss}` : ' '}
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
        {Math.min(drill.index + 1, drill.queue.length)} / {drill.queue.length}
      </p>
    </section>
  )
}
