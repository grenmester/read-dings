import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import BeginnerNote from '../components/BeginnerNote'
import LetterSetToggle from '../components/LetterSetToggle'
import { OptionGroup, ToggleGroup } from '../components/OptionGroup'
import SettingsPanel, { SettingRow } from '../components/SettingsPanel'
import ShareResult from '../components/ShareResult'
import TypingTest from '../components/TypingTest'
import type { Letter } from '../content/glyphs/glyphs'
import { decodeChallenge, randomSeed, SECONDS, testWords, WORD_COUNTS, type TestConfig, type TestMode } from '../lib/challenge'
import { toSegments } from '../lib/segments'
import { testLabel } from '../lib/shareCard'
import { coarsePointer } from '../lib/browser'
import { useLetterSet } from '../lib/useLetterSet'
import { flag, oneOf, useStored } from '../lib/useStored'
import { usePageTitle } from '../lib/usePageTitle'
import { storageKey } from '../content/site'
import { COPY } from '../content/copy'

const MODE = 'type'
/** Lines of the test shown at once; the current line stays on top. */
const VISIBLE_LINES = 8
const TEST_MODE_KEY = storageKey('type:mode')
const LENGTH_KEY = storageKey('type:length')
const SECONDS_KEY = storageKey('type:seconds')
const REVEAL_KEY = storageKey('type:reveal')
const TIMER_KEY = storageKey('type:timer')
const LIVE_WPM_KEY = storageKey('type:live-wpm')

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
  const [mode, setMode] = useStored<TestMode>(TEST_MODE_KEY, oneOf(['time', 'words'] as const, 'time'))
  const [length, setLength] = useStored<number>(LENGTH_KEY, oneOf(WORD_COUNTS, 25))
  const [seconds, setSeconds] = useStored<number>(SECONDS_KEY, oneOf(SECONDS, 30))
  const [reveal, setReveal] = useStored(REVEAL_KEY, flag(false))
  const [timer, setTimer] = useStored(TIMER_KEY, flag(true))
  const [liveWpm, setLiveWpm] = useStored(LIVE_WPM_KEY, flag(false))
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
  /** A new length or mode starts a new test and puts focus back on the text. */
  const pick =
    <T,>(set: (v: T) => void) =>
    (value: T) => {
      set(value)
      restart()
      refocus()
    }
  const display = (set: (on: boolean) => void, on: boolean) => () => {
    set(!on)
    refocus()
  }
  return (
    <div className="mode">
      <BeginnerNote />
      <h1 className="mode-title">type</h1>
      <p className="tagline">{COPY.intros.type}</p>
      {challenge && (
        <p className="challenge-banner">
          challenge · {testLabel(challenge)} · beat {challenge.wpm} wpm at {challenge.accuracy}% ·{' '}
          <Link to="/type">leave challenge</Link>
        </p>
      )}
      {!challenge && (
        // Like typings.gg: the test's length sits right above the text.
        <div className="test-picker">
          <OptionGroup label="test" options={['time', 'words'] as const} value={mode} onPick={pick(setMode)} />
          <span className="test-picker-rule" aria-hidden="true" />
          {mode === 'time' ? (
            <OptionGroup label="seconds" options={SECONDS} value={seconds} onPick={pick(setSeconds)} />
          ) : (
            <OptionGroup label="words" options={WORD_COUNTS} value={length} onPick={pick(setLength)} />
          )}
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
          <ToggleGroup
            label="show"
            toggles={[
              { label: 'reveal as you type', on: reveal, onToggle: display(setReveal, reveal) },
              { label: 'timer', on: timer, onToggle: display(setTimer, timer) },
              { label: 'live wpm', on: liveWpm, onToggle: display(setLiveWpm, liveWpm) },
            ]}
          />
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
