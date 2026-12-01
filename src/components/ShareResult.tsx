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

const canShare = () => typeof navigator !== 'undefined' && typeof navigator.share === 'function'

/** Under the type results: how you did against a challenge, plus share, copy link and save image. */
export default function ShareResult({ config, text, result, against }: Props) {
  const [status, setStatus] = useState('')
  const accuracy = Math.round(result.accuracy * 100)
  const url = challengeUrl({ ...config, wpm: result.wpm, accuracy })
  const pitch = `I read dings at ${result.wpm} wpm with ${accuracy}% accuracy (${testLabel(config)}). Can you beat it?`
  const message = `${pitch} ${url}`
  // Draw the card as soon as the results show: share() must reach navigator.share quickly,
  // or Safari drops the tap's permission to open the share sheet.
  const [card] = useState(() => {
    const drawing = renderShareCard({ config, text, wpm: result.wpm, accuracy, learned: learnedLetters().length, colors: themeColors() })
    drawing.catch(() => {})
    return drawing
  })

  const share = async () => {
    try {
      const file = new File([await card], 'read-dings.png', { type: 'image/png' })
      const withImage = navigator.canShare?.({ files: [file] })
      // Some apps drop the text when files are attached, so the link also goes in `url`.
      await navigator.share(withImage ? { files: [file], text: pitch, url } : { text: pitch, url })
    } catch (e) {
      // Closing the share sheet isn't an error worth showing.
      if ((e as Error).name !== 'AbortError') setStatus("couldn't share; try copy link")
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message)
      setStatus('link copied')
    } catch {
      setStatus("couldn't copy the link")
    }
  }

  const save = async () => {
    try {
      const href = URL.createObjectURL(await card)
      const a = document.createElement('a')
      a.href = href
      a.download = 'read-dings.png'
      a.click()
      // Some browsers cancel the download if the URL is revoked in the same tick.
      setTimeout(() => URL.revokeObjectURL(href), 1000)
      setStatus('saved')
    } catch {
      setStatus("couldn't make the image")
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
        {canShare() && (
          <button type="button" className="primary-button" onClick={share}>
            share
          </button>
        )}
        <button type="button" className="secondary-button" onClick={copy}>
          copy link
        </button>
        <button type="button" className="secondary-button" onClick={save}>
          save image
        </button>
      </div>
      <p className="counter" aria-live="polite">
        {status || 'friends who open the link get the same words'}
      </p>
    </div>
  )
}
