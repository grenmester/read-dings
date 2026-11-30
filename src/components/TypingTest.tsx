import { useRef, useState } from 'react'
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
}

interface Result {
  wpm: number
  accuracy: number
}

/** A forgiving, scored typing run with WPM/accuracy results and Tab to restart. */
export default function TypingTest({ text, segments, onRestart, revealTyped }: Props) {
  const [result, setResult] = useState<Result | null>(null)
  const started = useRef(0)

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

  return (
    <TypingArea
      text={text}
      targets={new Set()}
      segments={segments}
      revealTyped={revealTyped}
      onComplete={onComplete}
      onFirstKey={() => (started.current = Date.now())}
      autoFocus
    />
  )
}
