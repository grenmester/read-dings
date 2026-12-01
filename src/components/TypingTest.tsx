import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Segment } from '../lib/dings'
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
  /** Extra controls under the results, e.g. sharing. */
  resultActions?: (result: TestResult) => ReactNode
}

const TICK_MS = 250

/** A forgiving, scored typing run with WPM/accuracy results and Tab to restart. */
export default function TypingTest({ text, segments, onRestart, revealTyped, showTimer, showWpm, timeLimit, resultActions }: Props) {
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

  const finish = (value: string, ms: number) => {
    const correct = charStates(text, value).filter((s) => s === 'correct').length
    setResult({ wpm: wpm(correct, ms), accuracy: accuracy(text, value) })
  }

  useEffect(() => {
    if (!running || !(showStats || limitMs)) return
    const t = setInterval(() => {
      const at = Date.now()
      setNow(at)
      if (limitMs && at - started.current >= limitMs) finish(typedRef.current, limitMs)
    }, TICK_MS)
    return () => clearInterval(t)
  })

  useKey('Tab', (e) => {
    // Only hijack Tab while typing or on the results, so keyboard navigation still works elsewhere.
    const typing = document.activeElement?.classList.contains('typing-input')
    if (!typing && !result) return
    e.preventDefault()
    onRestart()
  })

  if (result) {
    return (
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
    )
  }

  const elapsed = Math.max(0, now - (startedAt ?? now))
  const correct = charStates(text, typed).filter((s) => s === 'correct').length
  const stats = [
    limitMs ? `${Math.max(0, Math.ceil((limitMs - elapsed) / 1000))}s left` : showTimer && `${Math.floor(elapsed / 1000)}s`,
    showWpm && `${elapsed > 0 ? wpm(correct, elapsed) : 0} wpm`,
  ].filter(Boolean)

  return (
    <>
      {/* Always present when enabled, so the text doesn't shift down on the first key. */}
      {showStats && (
        <p className="live-stats" data-testid="live-stats">
          {startedAt !== null && stats.join(' · ')}
        </p>
      )}
      <TypingArea
        text={text}
        targets={new Set()}
        segments={segments}
        revealTyped={revealTyped}
        onComplete={(value) => finish(value, Date.now() - started.current)}
        onFirstKey={() => {
          started.current = Date.now()
          setStartedAt(started.current)
          setNow(started.current)
        }}
        onType={(value) => {
          typedRef.current = value
          setTyped(value)
        }}
        autoFocus
      />
    </>
  )
}
