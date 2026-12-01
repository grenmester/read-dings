import { useState, type MouseEvent } from 'react'
import BeginnerNote from '../components/BeginnerNote'
import LetterSetToggle from '../components/LetterSetToggle'
import SettingsPanel, { SettingRow } from '../components/SettingsPanel'
import TypingTest from '../components/TypingTest'
import type { Letter } from '../glyphs/glyphs'
import { toSegments } from '../lib/dings'
import { coarsePointer } from '../lib/sidebar'
import { readJson, writeJson } from '../lib/storage'
import { useLetterSet } from '../lib/useLetterSet'
import { pickWords } from '../lib/words'

const MODE = 'type'
const LENGTHS = [10, 25, 50] as const
const LENGTH_KEY = 'read-dings:type:length'
const REVEAL_KEY = 'read-dings:type:reveal'
const TIMER_KEY = 'read-dings:type:timer'
const LIVE_WPM_KEY = 'read-dings:type:live-wpm'

function loadLength(): number {
  const saved = readJson(LENGTH_KEY)
  return LENGTHS.includes(saved as (typeof LENGTHS)[number]) ? (saved as number) : 25
}

/** A remembered on/off setting. */
function useFlag(key: string, fallback: boolean) {
  const [on, setOn] = useState(() => {
    const saved = readJson(key)
    return typeof saved === 'boolean' ? saved : fallback
  })
  const toggle = () => {
    writeJson(key, !on)
    setOn(!on)
  }
  return [on, toggle] as const
}

const noBlur = (e: MouseEvent<HTMLButtonElement>) => e.detail > 0 && e.currentTarget.blur()
// Straight back to typing after flipping a setting (not on touch screens, where it would pop
// the keyboard over the settings).
const refocus = () => {
  if (!coarsePointer()) document.querySelector<HTMLInputElement>('.typing-input')?.focus()
}

export default function TypePage() {
  const [length, setLength] = useState(loadLength)
  const [reveal, toggleReveal] = useFlag(REVEAL_KEY, false)
  const [timer, toggleTimer] = useFlag(TIMER_KEY, true)
  const [liveWpm, toggleLiveWpm] = useFlag(LIVE_WPM_KEY, false)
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

  const displayToggles = [
    { label: 'reveal as you type', on: reveal, toggle: toggleReveal },
    { label: 'timer', on: timer, toggle: toggleTimer },
    { label: 'live wpm', on: liveWpm, toggle: toggleLiveWpm },
  ]

  return (
    <div className="mode">
      <BeginnerNote />
      <h1 className="mode-title">type</h1>
      <SettingsPanel onToggle={refocus} summary={`${letterSet.set === 'all' ? 'all A–Z' : letterSet.set} · ${length} words`}>
        <SettingRow label="letters">
          <LetterSetToggle
            value={letterSet.set}
            onChange={(set) => switchLetters(letterSet.changeSet(set))}
            fellBack={letterSet.fellBack}
            custom={letterSet.custom}
            hasLearned={letterSet.hasLearned}
            onToggleLetter={(l) => switchLetters(letterSet.toggleLetter(l))}
          />
        </SettingRow>
        <SettingRow label="words">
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
        </SettingRow>
        <SettingRow label="show">
          <div className="letter-set" role="group" aria-label="show">
            {displayToggles.map(({ label, on, toggle }) => (
              <button
                key={label}
                type="button"
                aria-pressed={on}
                onClick={(e) => {
                  noBlur(e)
                  toggle()
                  refocus()
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </SettingRow>
      </SettingsPanel>
      <TypingTest
        key={run}
        text={text}
        segments={toSegments(text, new Set(letters))}
        revealTyped={reveal}
        showTimer={timer}
        showWpm={liveWpm}
        onRestart={() => restart()}
      />
      <p className="counter">tab restart</p>
    </div>
  )
}
