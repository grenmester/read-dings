import { useState, type MouseEvent } from 'react'
import BeginnerNote from '../components/BeginnerNote'
import LetterSetToggle from '../components/LetterSetToggle'
import TypingTest from '../components/TypingTest'
import type { Letter } from '../glyphs/glyphs'
import { toSegments } from '../lib/dings'
import { readJson, writeJson } from '../lib/storage'
import { useLetterSet } from '../lib/useLetterSet'
import { pickWords } from '../lib/words'

const MODE = 'type'
const LENGTHS = [10, 25, 50] as const
const LENGTH_KEY = 'read-dings:type:length'
const REVEAL_KEY = 'read-dings:type:reveal'

function loadLength(): number {
  const saved = readJson(LENGTH_KEY)
  return LENGTHS.includes(saved as (typeof LENGTHS)[number]) ? (saved as number) : 25
}

const noBlur = (e: MouseEvent<HTMLButtonElement>) => e.detail > 0 && e.currentTarget.blur()

export default function TypePage() {
  const [length, setLength] = useState(loadLength)
  const [reveal, setReveal] = useState(() => readJson(REVEAL_KEY) === true)
  const letterSet = useLetterSet(MODE)
  const { letters } = letterSet
  const newWords = (count = length, from: Letter[] = letters) => pickWords(new Set(from), count, Math.random)
  const [words, setWords] = useState(() => newWords())
  const [run, setRun] = useState(0)
  const text = words.join(' ')

  const restart = (count = length, from: Letter[] = letters) => {
    setWords(newWords(count, from))
    setRun((r) => r + 1)
  }
  const switchLetters = (next: Letter[] | null) => next && restart(length, next)

  return (
    <div className="mode">
      <BeginnerNote />
      <h1 className="mode-title">type</h1>
      <div className="settings">
        <LetterSetToggle
          value={letterSet.set}
          onChange={(set) => switchLetters(letterSet.changeSet(set))}
          fellBack={letterSet.fellBack}
          custom={letterSet.custom}
          onToggleLetter={(l) => switchLetters(letterSet.toggleLetter(l))}
        />
        <div className="letter-set" role="group" aria-label="words">
          {LENGTHS.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={length === n}
              onClick={(e) => {
                noBlur(e)
                writeJson(LENGTH_KEY, n)
                setLength(n)
                restart(n)
              }}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="letter-set">
          <button
            type="button"
            aria-pressed={reveal}
            onClick={(e) => {
              noBlur(e)
              writeJson(REVEAL_KEY, !reveal)
              setReveal(!reveal)
              // Straight back to typing.
              document.querySelector<HTMLInputElement>('.typing-input')?.focus()
            }}
          >
            reveal as you type
          </button>
        </div>
      </div>
      <TypingTest
        key={run}
        text={text}
        segments={toSegments(text, new Set(letters))}
        revealTyped={reveal}
        onRestart={() => restart()}
      />
      <p className="counter">tab restart</p>
    </div>
  )
}
