import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Segment } from '../lib/segments'
import { accuracy, charStates, wpm } from '../lib/typing'
import { useKey } from '../lib/useKey'
import TypingArea from './TypingArea'

export interface TestResult {
  wpm: number
  /** 0 to 1. */
  accuracy: number
}

interface Props {
  text: string
  segments: Segment[]
  /** Start a new run; the parent should also remount this component (via `key`). */
  onRestart: () => void
  revealTyped?: boolean
  /** Show seconds elapsed while typing (a timed test always shows time left). */
  showTimer?: boolean
  /** Show words per minute while typing. */
  showWpm?: boolean
  /** Seconds: the test ends when time runs out, scoring what was typed so far. */
  timeLimit?: number
  /** Show the text this many lines at a time while typing. */
  lines?: number
  /** Extra controls under the results, e.g. sharing. */
  resultActions?: (result: TestResult) => ReactNode
}

const TICK_MS = 250

/** A forgiving, scored typing run with WPM/accuracy results and Tab to restart. */
export default function TypingTest({ text, segments, onRestart, revealTyped, showTimer, showWpm, timeLimit, resultActions, lines }: Props) {
  const [result, setResult] = useState<TestResult | null>(null)
  const started = useRef(0)
  const [typed, setTyped] = useState('')
  const typedRef = useRef('')
  // When typing started (null until the first key) and the latest clock tick, for live stats.
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const limitMs = timeLimit ? timeLimit * 1000 : null
  const showStats = !!(showTimer || showWpm || limitMs)
  const running = startedAt !== null && !result

  const done = useRef(false)
  const finish = (value: string, ms: number) => {
    // Only the first ending counts (time running out and the last word can land together).
    if (done.current) return
    done.current = true
    const correct = charStates(text, value).filter((s) => s === 'correct').length
    setResult({ wpm: wpm(correct, ms), accuracy: accuracy(text, value) })
  }
  const finishRef = useRef(finish)
  useEffect(() => {
    finishRef.current = finish
  })
  /** Ends a timed test once its time is up; true if it did. */
  const timeUp = (at: number) => {
    if (!limitMs || at - started.current < limitMs) return false
    finishRef.current(typedRef.current, limitMs)
    return true
  }
  const timeUpRef = useRef(timeUp)
  useEffect(() => {
    timeUpRef.current = timeUp
  })

  // One steady clock for the whole run: keystrokes must not restart it, or it never ticks.
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      const at = Date.now()
      setNow(at)
      timeUpRef.current(at)
    }, TICK_MS)
    return () => clearInterval(t)
  }, [running])

  useKey('Tab', (e) => {
    // Only hijack Tab while typing or on the results, so keyboard navigation still works elsewhere.
    const typing = document.activeElement?.classList.contains('typing-input')
    if (!typing && !result) return
    e.preventDefault()
    onRestart()
  })

  const elapsed = Math.max(0, now - (startedAt ?? now))
  const correct = charStates(text, typed).filter((s) => s === 'correct').length
  const stats = [
    limitMs ? `${Math.max(0, Math.ceil((limitMs - elapsed) / 1000))}s left` : showTimer && `${Math.floor(elapsed / 1000)}s`,
    showWpm && `${elapsed > 0 ? wpm(correct, elapsed) : 0} wpm`,
  ].filter(Boolean)

  return (
    <>
      {/* Always present when enabled, so the text never moves: not on the first key, not at the end. */}
      {showStats && (
        <p className="live-stats" data-testid="live-stats">
          {startedAt !== null && !result && stats.join(' · ')}
        </p>
      )}
      <TypingArea
        text={text}
        targets={new Set()}
        segments={segments}
        revealTyped={revealTyped}
        onComplete={(value) => {
          if (!timeUp(Date.now())) finish(value, Date.now() - started.current)
        }}
        onFirstKey={() => {
          started.current = Date.now()
          setStartedAt(started.current)
          setNow(started.current)
        }}
        lines={lines}
        locked={result !== null}
        onType={(value) => {
          // Keys after the deadline don't count, even if the clock hasn't ticked yet.
          if (timeUp(Date.now())) return
          typedRef.current = value
          setTyped(value)
        }}
        autoFocus
      />
      {result && (
        <div className="results-wrap">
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
          {resultActions?.(result)}
        </div>
      )}
    </>
  )
}
