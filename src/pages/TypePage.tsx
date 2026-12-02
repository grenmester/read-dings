import { useMemo, useState, type MouseEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import BeginnerNote from '../components/BeginnerNote'
import LetterSetToggle from '../components/LetterSetToggle'
import SettingsPanel, { SettingRow } from '../components/SettingsPanel'
import ShareResult from '../components/ShareResult'
import TypingTest from '../components/TypingTest'
import type { Letter } from '../glyphs/glyphs'
import { decodeChallenge, randomSeed, SECONDS, testWords, WORD_COUNTS, type TestConfig, type TestMode } from '../lib/challenge'
import { toSegments } from '../lib/dings'
import { testLabel } from '../lib/shareCard'
import { coarsePointer } from '../lib/sidebar'
import { readJson, writeJson } from '../lib/storage'
import { useLetterSet } from '../lib/useLetterSet'
import { usePageTitle } from '../lib/usePageTitle'

const MODE = 'type'
/** Lines of the test shown at once; the current line stays on top. */
const VISIBLE_LINES = 8
const TEST_MODE_KEY = 'read-dings:type:mode'
const LENGTH_KEY = 'read-dings:type:length'
const SECONDS_KEY = 'read-dings:type:seconds'
const REVEAL_KEY = 'read-dings:type:reveal'
const TIMER_KEY = 'read-dings:type:timer'
const LIVE_WPM_KEY = 'read-dings:type:live-wpm'

/** A remembered choice from a fixed list. */
function loadChoice<T>(key: string, options: readonly T[], fallback: T): T {
  const saved = readJson(key)
  return options.includes(saved as T) ? (saved as T) : fallback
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
  usePageTitle('typing test')
  const [params] = useSearchParams()
  const code = params.get('c') ?? ''
  const challenge = useMemo(() => decodeChallenge(code), [code])
  const [mode, setMode] = useState<TestMode>(() => loadChoice(TEST_MODE_KEY, ['time', 'words'] as const, 'time'))
  const [length, setLength] = useState<number>(() => loadChoice(LENGTH_KEY, WORD_COUNTS, 25))
  const [seconds, setSeconds] = useState<number>(() => loadChoice(SECONDS_KEY, SECONDS, 30))
  const [reveal, toggleReveal] = useFlag(REVEAL_KEY, false)
  const [timer, toggleTimer] = useFlag(TIMER_KEY, true)
  const [liveWpm, toggleLiveWpm] = useFlag(LIVE_WPM_KEY, false)
  const letterSet = useLetterSet(MODE)
  const [seed, setSeed] = useState(randomSeed)
  const [run, setRun] = useState(0)

  // A challenge link fixes the test; otherwise it comes from the settings and a fresh seed.
  const config: TestConfig = challenge ?? {
    mode,
    amount: mode === 'time' ? seconds : length,
    letters: letterSet.letters,
    seed,
  }
  const { mode: testMode, amount, seed: testSeed } = config
  const letterKey = config.letters.join('')
  const words = useMemo(
    () => testWords({ mode: testMode, amount, letters: [...letterKey] as Letter[], seed: testSeed }),
    [testMode, amount, letterKey, testSeed],
  )
  const text = words.join(' ')

  /** A new test: new words, except in a challenge, where it's a retry of the same words. */
  const restart = () => {
    if (!challenge) setSeed(randomSeed())
    setRun((r) => r + 1)
  }
  const switchLetters = (next: Letter[] | null) => next && restart()
  const pick = <T,>(key: string, set: (v: T) => void) => (value: T) => {
    writeJson(key, value)
    set(value)
    restart()
  }

  const displayToggles = [
    { label: 'reveal as you type', on: reveal, toggle: toggleReveal },
    { label: 'timer', on: timer, toggle: toggleTimer },
    { label: 'live wpm', on: liveWpm, toggle: toggleLiveWpm },
  ]
  const choices = <T extends string | number>(label: string, values: readonly T[], current: T, onPick: (v: T) => void) => (
    <div className="letter-set" role="group" aria-label={label}>
      {values.map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={current === v}
          onClick={(e) => {
            noBlur(e)
            onPick(v)
            refocus()
          }}
        >
          {v}
        </button>
      ))}
    </div>
  )

  return (
    <div className="mode">
      <BeginnerNote />
      <h1 className="mode-title">type</h1>
      <p className="tagline">a typing test written in dings</p>
      {challenge && (
        <p className="challenge-banner">
          challenge · {testLabel(challenge)} · beat {challenge.wpm} wpm at {challenge.accuracy}% ·{' '}
          <Link to="/type">leave challenge</Link>
        </p>
      )}
      {!challenge && (
        // Like typings.gg: the test's length sits right above the text.
        <div className="test-picker">
          {choices('test', ['time', 'words'] as const, mode, pick(TEST_MODE_KEY, setMode))}
          <span className="test-picker-rule" aria-hidden="true" />
          {mode === 'time'
            ? choices('seconds', SECONDS, seconds as (typeof SECONDS)[number], pick(SECONDS_KEY, setSeconds))
            : choices('words', WORD_COUNTS, length as (typeof WORD_COUNTS)[number], pick(LENGTH_KEY, setLength))}
        </div>
      )}
      <SettingsPanel onToggle={refocus}>
        {!challenge && (
          <>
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
          </>
        )}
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
        key={`${run}:${code}`}
        text={text}
        segments={toSegments(text, new Set(config.letters))}
        revealTyped={reveal}
        showTimer={timer}
        showWpm={liveWpm}
        timeLimit={config.mode === 'time' ? config.amount : undefined}
        lines={VISIBLE_LINES}
        onRestart={restart}
        resultActions={(result) => <ShareResult config={config} text={text} result={result} against={challenge} />}
      />
      <p className="counter">tab {challenge ? 'retry' : 'restart'}</p>
    </div>
  )
}
