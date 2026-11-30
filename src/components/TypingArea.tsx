import { useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react'
import type { Letter } from '../glyphs/glyphs'
import { toSegments } from '../lib/dings'
import { charStates } from '../lib/typing'
import DingsText from './DingsText'

interface Props {
  text: string
  targets: ReadonlySet<Letter>
  onComplete: (typed: string) => void
  onFirstKey?: () => void
  autoFocus?: boolean
}

/** How far past the end of the text the learner may type before input is ignored. */
const OVERTYPE = 5

/**
 * typings.gg-style typing: the text itself shows progress. A visually hidden input holds what's
 * typed, so the on-screen keyboard opens on phones. Remount (via `key`) to start a new text.
 */
export default function TypingArea({ text, targets, onComplete, onFirstKey, autoFocus }: Props) {
  const [typed, setTyped] = useState('')
  const [focused, setFocused] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const finished = useRef(false)

  const finish = (value: string) => {
    if (finished.current) return
    finished.current = true
    onComplete(value)
  }

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.slice(0, text.length + OVERTYPE)
    if (!typed && value) onFirstKey?.()
    const grew = value.length > typed.length
    setTyped(value)
    if (grew && value.length >= text.length) finish(value)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && typed) finish(typed)
  }

  const states = charStates(text, typed)

  return (
    <div
      className={focused ? 'typing-area focused' : 'typing-area'}
      data-testid="typing-area"
      data-text={text}
      onClick={() => input.current?.focus()}
    >
      <DingsText segments={toSegments(text, targets)} states={states} caret={focused ? Math.min(typed.length, text.length) : undefined} />
      <input
        ref={input}
        className="typing-input"
        aria-label="type the text"
        value={typed}
        onChange={onChange}
        onKeyDown={onKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoFocus={autoFocus}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      {!focused && <p className="typing-hint">click or tap here to type</p>}
    </div>
  )
}
