import { useEffect, useRef, useState } from 'react'
import type { Segment } from '../lib/dings'
import { accuracy, charStates, wpm } from '../lib/typing'
import { useKey } from '../lib/useKey'
import TypingArea from './TypingArea'

interface Props {
  text: string
  segments: Segment[]
  /** Start a new run; the parent should also remount this component (via `key`). */
  onRestart: () => void
  revealTyped?: boolean
  /** Show seconds elapsed while typing. */
  showTimer?: boolean
  /** Show words per minute while typing. */
  showWpm?: boolean
}

interface Result {
  wpm: number
  accuracy: number
}

/** A forgiving, scored typing run with WPM/accuracy results and Tab to restart. */
const TICK_MS = 500

export default function TypingTest({ text, segments, onRestart, revealTyped, showTimer, showWpm }: Props) {
  const [result, setResult] = useState<Result | null>(null)
  const started = useRef(0)
  const [typed, setTyped] = useState('')
  // When typing started (null until the first key) and the latest clock tick, for live stats.
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const live = startedAt !== null && !result && (showTimer || showWpm)
  const statsLine = !result && (showTimer || showWpm)

  useEffect(() => {
    if (!live) return
    const t = setInterval(() => setNow(Date.now()), TICK_MS)
    return () => clearInterval(t)
  }, [live])

  useKey('Tab', (e) => {
    // Only hijack Tab while typing or on the results, so keyboard navigation still works elsewhere.
    const typing = document.activeElement?.classList.contains('typing-input')
    if (!typing && !result) return
    e.preventDefault()
    onRestart()
  })

  const onComplete = (typed: string) => {
    const correct = charStates(text, typed).filter((s) => s === 'correct').length
    setResult({ wpm: wpm(correct, Date.now() - started.current), accuracy: accuracy(text, typed) })
  }

  if (result) {
    return (
      <div className="results" aria-live="polite">
        <div>
          <strong>{result.wpm}</strong>
          <span>wpm</span>
        </div>
        <div>
          <strong>{Math.round(result.accuracy * 100)}%</strong>
          <span>accuracy</span>
        </div>
        <button type="button" className="primary-button" onClick={onRestart}>
          restart ⇥
        </button>
      </div>
    )
  }

  const elapsed = Math.max(0, now - (startedAt ?? now))
  const correct = charStates(text, typed).filter((s) => s === 'correct').length
  const stats = [
    showTimer && `${Math.floor(elapsed / 1000)}s`,
    showWpm && `${elapsed > 0 ? wpm(correct, elapsed) : 0} wpm`,
  ].filter(Boolean)

  return (
    <>
      {/* Always present when enabled, so the text doesn't shift down on the first key. */}
      {statsLine && (
        <p className="live-stats" data-testid="live-stats">
          {startedAt !== null && stats.join(' · ')}
        </p>
      )}
      <TypingArea
        text={text}
        targets={new Set()}
        segments={segments}
        revealTyped={revealTyped}
        onComplete={onComplete}
        onFirstKey={() => {
          started.current = Date.now()
          setStartedAt(started.current)
          setNow(started.current)
        }}
        onType={setTyped}
        autoFocus
      />
    </>
  )
}
