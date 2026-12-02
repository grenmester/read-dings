import { useState } from 'react'
import { challengeUrl, type Challenge, type TestConfig } from '../lib/challenge'
import { learnedLetters } from '../lib/letterSets'
import { renderShareCard, testLabel } from '../lib/shareCard'
import type { TestResult } from './TypingTest'

interface Props {
  config: TestConfig
  text: string
  result: TestResult
  /** The challenge this run answered, if any. */
  against: Challenge | null
}

function themeColors() {
  const style = getComputedStyle(document.documentElement)
  const get = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback
  return { bg: get('--bg', '#16181d'), fg: get('--fg', '#d9d6cf'), muted: get('--muted', '#6b6f78'), accent: get('--accent', '#e2b86b') }
}

const canCopyImages = () =>
  typeof window !== 'undefined' && typeof window.ClipboardItem === 'function' && !!navigator.clipboard?.write

/** Under the type results: how you did against a challenge, plus copy link and copy image. */
export default function ShareResult({ config, text, result, against }: Props) {
  const [status, setStatus] = useState('')
  const accuracy = Math.round(result.accuracy * 100)
  const url = challengeUrl({ ...config, wpm: result.wpm, accuracy })
  const message = `I read dings at ${result.wpm} wpm with ${accuracy}% accuracy (${testLabel(config)}). Can you beat it?\n${url}`
  // Draw the card as soon as the results show: the clipboard write must start right away on the
  // tap, or Safari drops the tap's permission.
  const [card] = useState(() => {
    const drawing = renderShareCard({ config, text, wpm: result.wpm, accuracy, learned: learnedLetters().length, colors: themeColors() })
    drawing.catch(() => {})
    return drawing
  })

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message)
      setStatus('link copied')
    } catch {
      setStatus("couldn't copy the link")
    }
  }

  const copyImage = async () => {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': card })])
      setStatus('image copied')
    } catch {
      setStatus("couldn't copy the image")
    }
  }

  return (
    <div className="share-result">
      {against && (
        <p className="versus">
          you: {result.wpm} wpm · them: {against.wpm} wpm ·{' '}
          {result.wpm > against.wpm ? 'you win!' : result.wpm === against.wpm ? 'a tie' : 'so close, tab to retry'}
        </p>
      )}
      <div className="done-actions">
        <button type="button" className="secondary-button" onClick={copy}>
          copy link
        </button>
        {canCopyImages() && (
          <button type="button" className="secondary-button" onClick={copyImage}>
            copy image
          </button>
        )}
      </div>
      <p className="counter" aria-live="polite">
        {status || 'friends who open the link get the same words'}
      </p>
    </div>
  )
}
