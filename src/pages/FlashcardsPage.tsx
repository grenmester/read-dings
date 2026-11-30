import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import BeginnerNote from '../components/BeginnerNote'
import LetterSetToggle from '../components/LetterSetToggle'
import Glyph from '../glyphs/Glyph'
import type { Letter } from '../glyphs/glyphs'
import { answerCard, createDeck, currentCard } from '../lib/deck'
import { lettersFor, loadLetterSet, saveLetterSet, type LetterSet } from '../lib/letterSets'

const MODE = 'flashcards'
const MISS_MS = 900

export default function FlashcardsPage() {
  const [set, setSet] = useState<LetterSet>(() => loadLetterSet(MODE))
  const { letters, fellBack } = lettersFor(set)
  const [deck, setDeck] = useState(() => createDeck(letters, Math.random))
  const [missed, setMissed] = useState<Letter | null>(null)
  const [focused, setFocused] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!missed) return
    const t = setTimeout(() => setMissed(null), MISS_MS)
    return () => clearTimeout(t)
  }, [missed])

  const changeSet = (next: LetterSet) => {
    if (next === set) return
    saveLetterSet(MODE, next)
    setSet(next)
    setDeck(createDeck(lettersFor(next).letters, Math.random))
    setMissed(null)
    input.current?.focus()
  }

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const key = e.target.value.slice(-1)
    // Only letters are answers; a stray space or digit shouldn't cost a streak.
    if (!/^[a-z]$/i.test(key) || missed) return
    const card = currentCard(deck)
    const result = answerCard(deck, key)
    setDeck(result.deck)
    if (!result.correct) setMissed(card)
  }

  const shown = missed ?? currentCard(deck)
  const { answered, right, streak } = deck.stats

  return (
    <div className="mode">
      <BeginnerNote />
      <h1 className="mode-title">flashcards</h1>
      <LetterSetToggle value={set} onChange={changeSet} fellBack={fellBack} />
      <div
        className={missed ? 'flashcard miss' : 'flashcard'}
        data-letter={shown}
        key={missed ? `miss-${answered}` : answered}
        onClick={() => input.current?.focus()}
      >
        <Glyph letter={shown} size={128} />
      </div>
      <p className="drill-feedback" aria-live="polite">
        {missed ? `it's ${missed}` : focused ? 'type its letter' : 'tap here to type'}
      </p>
      <input
        ref={input}
        className="drill-input"
        aria-label="type the letter"
        value=""
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoFocus
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      <p className="counter">
        <span>
          {right} / {answered} right
        </span>
        {' · '}
        <span>streak {streak}</span>
      </p>
    </div>
  )
}
