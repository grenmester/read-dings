import { useState } from 'react'
import TypingArea from '../../components/TypingArea'
import { priorByRecency, readCount } from '../../course/course'
import type { Lesson } from '../../course/types'
import { rampGlyphs } from '../../lib/dings'
import { shuffle } from '../../lib/rng'
import { mergeTallies, tallyMisses, type GlyphTally } from '../../lib/typing'

interface Props {
  lesson: Lesson
  onDone: (tally: GlyphTally) => void
}

/** Easy phrases first (context helps), then hard ones (you must know the glyph). */
function pickPhrases(lesson: Lesson): string[] {
  const count = readCount(lesson)
  const easyCount = lesson.review ? 0 : Math.ceil(count / 2)
  return [
    ...shuffle(lesson.phrases.easy, Math.random).slice(0, easyCount),
    ...shuffle(lesson.phrases.hard, Math.random).slice(0, count - easyCount),
  ]
}

export default function ReadStep({ lesson, onDone }: Props) {
  const [phrases] = useState(() => pickPhrases(lesson))
  const [index, setIndex] = useState(0)
  const [tally, setTally] = useState<GlyphTally>({})
  const prior = priorByRecency(lesson.id)
  // Earlier glyphs join phrase by phrase: the first shows only this lesson's, the last shows them all.
  const glyphs = rampGlyphs(lesson.targets, prior, phrases.length > 1 ? index / (phrases.length - 1) : 0)

  const onComplete = (_typed: string, misses: number[]) => {
    const next = mergeTallies(tally, tallyMisses(phrases[index], misses, glyphs))
    setTally(next)
    if (index + 1 < phrases.length) setIndex(index + 1)
    else onDone(next)
  }

  return (
    <section className="read">
      <p className="step-intro">read it, then type it in English. No mistakes allowed!</p>
      <TypingArea key={index} text={phrases[index]} targets={glyphs} onComplete={onComplete} strict autoFocus />
      <p className="counter">
        {index + 1} / {phrases.length}
      </p>
    </section>
  )
}
