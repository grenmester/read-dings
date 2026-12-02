import { useState, type MouseEvent } from 'react'
import BeginnerNote from '../components/BeginnerNote'
import DrawCanvas from '../components/DrawCanvas'
import LetterSetToggle from '../components/LetterSetToggle'
import Glyph from '../glyphs/Glyph'
import { GLYPHS, type Letter } from '../glyphs/glyphs'
import { createDeck, currentCard, markCard } from '../lib/deck'
import { useKeydown } from '../lib/useKey'
import { useLetterSet } from '../lib/useLetterSet'
import { usePageTitle } from '../lib/usePageTitle'

const MODE = 'draw'

/** Keys typed into buttons or fields belong to them, not to the page shortcuts. */
const fromControl = (e: KeyboardEvent) =>
  e.target instanceof Element && !!e.target.closest('button, input, textarea, select, a, [contenteditable]')

export default function DrawPage() {
  usePageTitle('draw')
  const letterSet = useLetterSet(MODE)
  const [deck, setDeck] = useState(() => createDeck(letterSet.letters, Math.random))
  const [revealed, setRevealed] = useState(false)
  // Bumped to remount (and so clear) the canvas.
  const [sheet, setSheet] = useState(0)

  const card = currentCard(deck)
  // Reveal only once something is drawn.
  const [drawn, setDrawn] = useState(false)
  const clear = () => {
    setSheet((n) => n + 1)
    setDrawn(false)
  }
  const reveal = () => drawn && setRevealed(true)
  const switchLetters = (letters: Letter[] | null) => {
    if (!letters) return
    setDeck({ ...createDeck(letters, Math.random), stats: deck.stats })
    setRevealed(false)
    clear()
  }
  const mark = (gotIt: boolean) => {
    if (!revealed) return
    setDeck(markCard(deck, gotIt))
    setRevealed(false)
    clear()
  }

  // Space reveals, Y/N mark (1/2 too), Backspace clears.
  useKeydown((e) => {
    if (fromControl(e) || e.metaKey || e.ctrlKey || e.altKey) return
    const k = e.key.toLowerCase()
    if (k === ' ') {
      e.preventDefault()
      reveal()
    } else if (k === 'y' || k === '1') mark(true)
    else if (k === 'n' || k === '2') mark(false)
    else if (k === 'backspace') clear()
  })

  const { answered, right, streak, best } = deck.stats
  const noBlur = (e: MouseEvent<HTMLButtonElement>) => e.detail > 0 && e.currentTarget.blur()

  return (
    <div className="mode">
      <BeginnerNote />
      <h1 className="mode-title">draw</h1>
      <p className="tagline">draw the glyph for each letter from memory</p>
      <LetterSetToggle
        value={letterSet.set}
        onChange={(set) => switchLetters(letterSet.changeSet(set))}
        fellBack={letterSet.fellBack}
        custom={letterSet.custom}
        hasLearned={letterSet.hasLearned}
        onToggleLetter={(l) => switchLetters(letterSet.toggleLetter(l))}
      />
      <p className="draw-prompt">
        draw <strong data-testid="draw-prompt">{card}</strong>
      </p>
      <div className="draw-row">
        <DrawCanvas key={sheet} onStroke={() => setDrawn(true)} />
        {revealed && (
          <div className="reveal" data-testid="reveal-glyph" data-letter={card}>
            <Glyph letter={card} size={160} label={GLYPHS[card].name} />
          </div>
        )}
      </div>
      <div className="done-actions">
        {revealed ? (
          <>
            <button type="button" className="secondary-button" onClick={(e) => (noBlur(e), mark(false))}>
              missed it (n)
            </button>
            <button type="button" className="primary-button" onClick={(e) => (noBlur(e), mark(true))}>
              got it (y)
            </button>
          </>
        ) : (
          <>
            <button type="button" className="secondary-button" onClick={(e) => (noBlur(e), clear())}>
              clear (⌫)
            </button>
            <button type="button" className="primary-button" disabled={!drawn} onClick={(e) => (noBlur(e), reveal())}>
              reveal (space)
            </button>
          </>
        )}
      </div>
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
