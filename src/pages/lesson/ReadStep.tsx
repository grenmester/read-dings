import { useState } from 'react'
import TypingArea from '../../components/TypingArea'
import type { Lesson } from '../../course/types'
import { shuffle } from '../../lib/rng'
import { mergeTallies, tallyGlyphs, type GlyphTally } from '../../lib/typing'

interface Props {
  lesson: Lesson
  onDone: (tally: GlyphTally) => void
}

const PHRASES_PER_RUN = 4

export default function ReadStep({ lesson, onDone }: Props) {
  const [items] = useState(() => [
    lesson.anchorWords.join(' '),
    ...shuffle([...lesson.phrases.easy, ...lesson.phrases.hard], Math.random).slice(0, PHRASES_PER_RUN),
  ])
  const [index, setIndex] = useState(0)
  const [tally, setTally] = useState<GlyphTally>({})
  const targets = new Set(lesson.targets)

  const onComplete = (typed: string) => {
    const next = mergeTallies(tally, tallyGlyphs(items[index], typed, targets))
    setTally(next)
    if (index + 1 < items.length) setIndex(index + 1)
    else onDone(next)
  }

  return (
    <section className="read">
      <p className="step-intro">read it, then type it in English</p>
      <TypingArea key={index} text={items[index]} targets={targets} onComplete={onComplete} autoFocus />
      <p className="counter">
        {index + 1} / {items.length}
      </p>
    </section>
  )
}
