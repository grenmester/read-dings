import { useState } from 'react'
import TypingTest from '../../components/TypingTest'
import { mixByRecency } from '../../content/course'
import type { Lesson } from '../../content/types'
import { rampSegments } from '../../lib/segments'
import { pickWords } from '../../lib/words'

const WORD_COUNT = 25

/** Forgiving, scored typing over words with this lesson's glyphs; earlier glyphs join as it goes. */
export default function PracticeStep({ lesson }: { lesson: Lesson }) {
  const targets = new Set(lesson.targets)
  const newWords = () => pickWords(targets, WORD_COUNT, Math.random)
  const [run, setRun] = useState(0)
  const [words, setWords] = useState(newWords)
  const segments = rampSegments(words, lesson.targets, mixByRecency(lesson))
  const restart = () => {
    setWords(newWords())
    setRun((r) => r + 1)
  }

  return (
    <section className="practice">
      <p className="step-intro">practice: type the words, mistakes allowed · tab restart</p>
      <TypingTest key={run} text={words.join(' ')} segments={segments} onRestart={restart} />
    </section>
  )
}
