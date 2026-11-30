import { useState } from 'react'
import TypingArea from '../../components/TypingArea'
import type { Lesson } from '../../course/types'
import { shuffle } from '../../lib/rng'
import { mergeTallies, tallyMisses, type GlyphTally } from '../../lib/typing'

interface Props {
  lesson: Lesson
  onDone: (tally: GlyphTally) => void
}

const EASY_PER_RUN = 2
const HARD_PER_RUN = 2

/** Anchor words, then easy phrases (context helps), then hard ones (you must know the glyph). */
function pickItems(lesson: Lesson): string[] {
  const { easy, hard } = lesson.phrases
  const easyCount = easy.length ? EASY_PER_RUN : 0
  return [
    lesson.anchorWords.join(' '),
    ...shuffle(easy, Math.random).slice(0, easyCount),
    ...shuffle(hard, Math.random).slice(0, EASY_PER_RUN + HARD_PER_RUN - easyCount),
  ]
}

export default function ReadStep({ lesson, onDone }: Props) {
  const [items] = useState(() => pickItems(lesson))
  const [index, setIndex] = useState(0)
  const [tally, setTally] = useState<GlyphTally>({})
  const targets = new Set(lesson.targets)

  const onComplete = (_typed: string, misses: number[]) => {
    const next = mergeTallies(tally, tallyMisses(items[index], misses, targets))
    setTally(next)
    if (index + 1 < items.length) setIndex(index + 1)
    else onDone(next)
  }

  return (
    <section className="read">
      <p className="step-intro">read it, then type it in English. No mistakes allowed!</p>
      <TypingArea key={index} text={items[index]} targets={targets} onComplete={onComplete} strict autoFocus />
      <p className="counter">
        {index + 1} / {items.length}
      </p>
    </section>
  )
}
