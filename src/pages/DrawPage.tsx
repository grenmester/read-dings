import { useState, type MouseEvent } from 'react'
import BeginnerNote from '../components/BeginnerNote'
import DrawCanvas from '../components/DrawCanvas'
import LetterSetToggle from '../components/LetterSetToggle'
import Glyph from '../glyphs/Glyph'
import { answerCard, createDeck, currentCard } from '../lib/deck'
import { lettersFor, loadLetterSet, saveLetterSet, type LetterSet } from '../lib/letterSets'
import { useKeydown } from '../lib/useKey'

const MODE = 'draw'

/** Keys typed into buttons or fields belong to them, not to the page shortcuts. */
const fromControl = (e: KeyboardEvent) =>
  e.target instanceof Element && !!e.target.closest('button, input, textarea, select, a, [contenteditable]')

export default function DrawPage() {
  const [set, setSet] = useState<LetterSet>(() => loadLetterSet(MODE))
  const { letters, fellBack } = lettersFor(set)
  const [deck, setDeck] = useState(() => createDeck(letters, Math.random))
  const [revealed, setRevealed] = useState(false)
  // Bumped to remount (and so clear) the canvas.
  const [sheet, setSheet] = useState(0)

  const card = currentCard(deck)
  const clear = () => setSheet((n) => n + 1)
  const mark = (gotIt: boolean) => {
    if (!revealed) return
    setDeck(answerCard(deck, gotIt ? card : '?').deck)
    setRevealed(false)
    clear()
  }
  const changeSet = (next: LetterSet) => {
    if (next === set) return
    saveLetterSet(MODE, next)
    setSet(next)
    setDeck(createDeck(lettersFor(next).letters, Math.random))
    setRevealed(false)
    clear()
  }

  // Space reveals, 1/G and 2/M mark, Backspace clears.
  useKeydown((e) => {
    if (fromControl(e) || e.metaKey || e.ctrlKey || e.altKey) return
    const k = e.key.toLowerCase()
    if (k === ' ') {
      e.preventDefault()
      setRevealed(true)
    } else if (k === '1' || k === 'g') mark(true)
    else if (k === '2' || k === 'm') mark(false)
    else if (k === 'backspace') clear()
  })

  const { answered, right, streak } = deck.stats
  const noBlur = (e: MouseEvent<HTMLButtonElement>) => e.detail > 0 && e.currentTarget.blur()

  return (
    <div className="mode">
      <BeginnerNote />
      <h1 className="mode-title">draw</h1>
      <LetterSetToggle value={set} onChange={changeSet} fellBack={fellBack} />
      <p className="draw-prompt">
        draw <strong data-testid="draw-prompt">{card}</strong>
      </p>
      <div className="draw-row">
        <DrawCanvas key={sheet} />
        {revealed && (
          <div className="reveal" data-testid="reveal-glyph" data-letter={card}>
            <Glyph letter={card} size={160} />
          </div>
        )}
      </div>
      <div className="done-actions">
        {revealed ? (
          <>
            <button type="button" className="secondary-button" onClick={(e) => (noBlur(e), mark(false))}>
              missed it (2)
            </button>
            <button type="button" className="primary-button" onClick={(e) => (noBlur(e), mark(true))}>
              got it (1)
            </button>
          </>
        ) : (
          <>
            <button type="button" className="secondary-button" onClick={(e) => (noBlur(e), clear())}>
              clear (⌫)
            </button>
            <button type="button" className="primary-button" onClick={(e) => (noBlur(e), setRevealed(true))}>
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
      </p>
    </div>
  )
}
