import { useRef, useState, type ChangeEvent } from 'react'
import BeginnerNote from '../components/BeginnerNote'
import LetterSetToggle from '../components/LetterSetToggle'
import Glyph from '../components/Glyph'
import { GLYPHS, type Letter } from '../content/glyphs/glyphs'
import { answerCard, createDeck, currentCard, type Deck } from '../lib/deck'
import { coarsePointer } from '../lib/browser'
import { useLetterSet } from '../lib/useLetterSet'
import { usePageTitle } from '../lib/usePageTitle'
import { COPY } from '../content/copy'

const MODE = 'flashcards'

/** A fresh deck for new letters; the session's stats carry over. */
const redeal = (deck: Deck, letters: Letter[]): Deck => ({ ...createDeck(letters, Math.random), stats: deck.stats })

export default function FlashcardsPage() {
  usePageTitle('flashcards')
  const input = useRef<HTMLInputElement>(null)
  const letterSet = useLetterSet(MODE)
  const [deck, setDeck] = useState(() => createDeck(letterSet.letters, Math.random))
  const [focused, setFocused] = useState(false)

  const switchLetters = (letters: Letter[] | null) => {
    if (!letters) return
    setDeck(redeal(deck, letters))
    if (!coarsePointer()) input.current?.focus()
  }

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const key = e.target.value.slice(-1)
    // Only letters are answers; a stray space or digit shouldn't cost a streak.
    if (!/^[a-z]$/i.test(key)) return
    setDeck(answerCard(deck, key).deck)
  }

  const shown = currentCard(deck)
  const { answered, right, streak, best } = deck.stats

  return (
    <div className="mode">
      <BeginnerNote />
      <h1 className="mode-title">flashcards</h1>
      <p className="tagline">{COPY.intros.flashcards}</p>
      <LetterSetToggle
        value={letterSet.set}
        onChange={(set) => switchLetters(letterSet.changeSet(set))}
        fellBack={letterSet.fellBack}
        custom={letterSet.custom}
        hasLearned={letterSet.hasLearned}
        onToggleLetter={(l) => switchLetters(letterSet.toggleLetter(l))}
      />
      <div className="flashcard-area" onClick={() => input.current?.focus()}>
        <div
          className={deck.missed ? 'flashcard miss' : 'flashcard'}
          data-letter={shown}
          key={deck.missed ? `miss-${answered}` : answered}
        >
          <Glyph letter={shown} size={128} label={GLYPHS[shown].name} />
        </div>
        <p className="drill-feedback" aria-live="polite">
          {deck.missed ? `it's ${shown}, type it to continue` : focused ? 'type its letter' : 'tap here to type'}
        </p>
      </div>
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
        {' · '}
        <span>best {best}</span>
      </p>
    </div>
  )
}
