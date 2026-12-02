import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { loadProgress } from '../lib/progress'
import { usePageTitle } from '../lib/usePageTitle'

const TYPES = [
  ['bug', 'something is broken or confusing'],
  ['feature', 'something you would like added or changed'],
  ['other', 'anything else'],
] as const

type Status = 'idle' | 'sending' | 'sent' | 'failed'

/** A short form that files feedback through /api/feedback (see api/feedback.ts). */
export default function FeedbackPage() {
  usePageTitle('feedback')
  const [params] = useSearchParams()
  const from = params.get('from') ?? ''
  const [type, setType] = useState<(typeof TYPES)[number][0]>('feature')
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  // Hidden from people; bots tend to fill it in.
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  const send = async (e: FormEvent) => {
    e.preventDefault()
    setStatus('sending')
    const context = {
      page: from.startsWith('/') ? from : '(direct)',
      lessonsDone: loadProgress().completed.length,
      theme: document.documentElement.dataset.theme ?? '',
      screen: `${window.innerWidth}x${window.innerHeight}`,
      browser: navigator.userAgent,
    }
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type, message, email, website, context }),
      })
      setStatus(res.ok ? 'sent' : 'failed')
    } catch {
      setStatus('failed')
    }
  }

  if (status === 'sent') {
    return (
      <div className="mode">
        <h1 className="mode-title">feedback</h1>
        <p aria-live="polite">thanks! every note gets read and helps decide what to build next.</p>
      </div>
    )
  }

  return (
    <div className="mode">
      <h1 className="mode-title">feedback</h1>
      <p className="tagline">found a bug, a confusing lesson, or have an idea? tell me.</p>
      <form className="feedback-form" onSubmit={send}>
        <fieldset className="feedback-types">
          <legend>what is it about?</legend>
          {TYPES.map(([value, hint]) => (
            <label key={value} title={hint}>
              <input type="radio" name="type" value={value} checked={type === value} onChange={() => setType(value)} />
              {value}
            </label>
          ))}
        </fieldset>
        <label className="feedback-field">
          <span>message</span>
          <textarea
            className="convert-input"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={3000}
            rows={5}
            required
          />
        </label>
        <label className="feedback-field">
          <span>email (optional)</span>
          <input
            className="convert-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            maxLength={200}
          />
        </label>
        <label className="feedback-trap" aria-hidden="true">
          website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
        <button type="submit" className="primary-button" disabled={!message.trim() || status === 'sending'}>
          {status === 'sending' ? 'sending…' : 'send'}
        </button>
        <p className="counter" aria-live="polite">
          {status === 'failed' ? "couldn't send right now; please try again in a bit" : ''}
        </p>
      </form>
    </div>
  )
}
