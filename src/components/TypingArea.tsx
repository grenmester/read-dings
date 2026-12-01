import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react'
import type { Letter } from '../glyphs/glyphs'
import { toSegments, type Segment } from '../lib/dings'
import { charStates } from '../lib/typing'
import DingsText from './DingsText'

interface Props {
  text: string
  targets: ReadonlySet<Letter>
  /** `misses` holds wrong keys per position in strict mode, and is empty otherwise. */
  onComplete: (typed: string, misses: number[]) => void
  /** Called once, on the first key. */
  onFirstKey?: () => void
  /** Called with the text so far after every change (forgiving mode). */
  onType?: (typed: string) => void
  /** Block wrong keys: the learner must type each character correctly to move on. */
  strict?: boolean
  /** Pre-built segments for `text`, when glyphs vary along it; defaults to `targets` everywhere. */
  segments?: Segment[]
  /** Turn each correctly typed glyph back into its English letter. */
  revealTyped?: boolean
  autoFocus?: boolean
}

/** How far past the end of the text the learner may type before input is ignored. */
const OVERTYPE = 5
/** Misses at one position before its English letter is shown under the glyph. */
const HINT_AFTER = 2
const FLASH_MS = 250

const same = (a: string, b: string) => a.toUpperCase() === b.toUpperCase()

/**
 * typings.gg-style typing: the text itself shows progress. A visually hidden input holds what's
 * typed, so the on-screen keyboard opens on phones. Remount (via `key`) to start a new text.
 */
export default function TypingArea({ text, targets, onComplete, onFirstKey, onType, strict, segments: given, revealTyped, autoFocus }: Props) {
  const [typed, setTyped] = useState('')
  const [misses, setMisses] = useState<number[]>(() => Array(text.length).fill(0))
  const [flash, setFlash] = useState<number | undefined>()
  const [focused, setFocused] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const finished = useRef(false)
  const started = useRef(false)

  useEffect(() => {
    if (flash === undefined) return
    const t = setTimeout(() => setFlash(undefined), FLASH_MS)
    return () => clearTimeout(t)
  }, [flash])

  const finish = (value: string, missed: number[]) => {
    if (finished.current) return
    finished.current = true
    onComplete(value, missed)
  }

  const onChangeForgiving = (value: string) => {
    value = value.slice(0, text.length + OVERTYPE)
    if (!started.current && value) {
      started.current = true
      onFirstKey?.()
    }
    const grew = value.length > typed.length
    setTyped(value)
    onType?.(value)
    if (grew && value.length >= text.length) finish(value, [])
  }

  // Accept new characters only while they're correct; the first wrong one is counted and dropped.
  const onChangeStrict = (value: string) => {
    if (value.length <= typed.length) return
    let next = typed
    const missed = [...misses]
    for (const ch of value.slice(typed.length)) {
      const pos = next.length
      if (pos >= text.length) break
      if (same(ch, text[pos])) {
        next += ch
      } else {
        missed[pos]++
        setFlash(pos)
        break
      }
    }
    if (!typed && next) onFirstKey?.()
    setTyped(next)
    setMisses(missed)
    if (next.length === text.length) finish(next, missed)
  }

  const onChange = (e: ChangeEvent<HTMLInputElement>) =>
    strict ? onChangeStrict(e.target.value) : onChangeForgiving(e.target.value)

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && typed && !strict) finish(typed, [])
  }

  const states = charStates(text, typed)
  const base = given ?? toSegments(text, targets)
  const segments: Segment[] = revealTyped
    ? base.map((seg, i) => (seg.kind === 'glyph' && states[i] === 'correct' ? { kind: 'text', char: seg.letter } : seg))
    : base
  // The hint only helps until the glyph is answered, so the learner can't lean on it afterwards.
  const hints = strict
    ? segments.map((seg, i) => seg.kind === 'glyph' && i >= typed.length && misses[i] >= HINT_AFTER)
    : undefined

  return (
    <div
      className={focused ? 'typing-area focused' : 'typing-area'}
      data-testid="typing-area"
      data-text={text}
      onClick={() => input.current?.focus()}
    >
      <DingsText
        segments={segments}
        states={states}
        caret={focused ? Math.min(typed.length, text.length) : undefined}
        hints={hints}
        flash={flash}
      />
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
