import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { getLesson } from '../course/course'
import type { Lesson } from '../course/types'
import { mergeTallies, type GlyphTally } from '../lib/typing'
import { useKey } from '../lib/useKey'
import DoneStep from './lesson/DoneStep'
import DrillStep from './lesson/DrillStep'
import MeetStep from './lesson/MeetStep'
import ReadStep from './lesson/ReadStep'

const STEPS = ['meet', 'drill', 'read', 'done'] as const
type Step = (typeof STEPS)[number]

/** Parses a lesson id from the URL; anything that isn't a known lesson id is undefined. */
export function lessonFromParam(param: string | undefined): Lesson | undefined {
  return param && /^\d+$/.test(param) ? getLesson(Number(param)) : undefined
}

export default function LessonPage() {
  const lesson = lessonFromParam(useParams().id)
  if (!lesson) return <Navigate to="/" replace />
  // Remount per lesson so "next lesson" starts fresh.
  return <LessonFlow key={lesson.id} lesson={lesson} />
}

function LessonFlow({ lesson }: { lesson: Lesson }) {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('meet')
  const [tally, setTally] = useState<GlyphTally>({})

  useKey('Escape', () => navigate('/'))

  const finishWith = (next: Step) => (more: GlyphTally) => {
    setTally((t) => mergeTallies(t, more))
    setStep(next)
  }

  return (
    <div className="lesson">
      <header className="lesson-header">
        <span>
          lesson {lesson.id} · {lesson.title}
        </span>
        <ol className="steps" aria-label="steps">
          {STEPS.map((s) => (
            <li key={s} className={s === step ? 'current' : undefined} aria-current={s === step ? 'step' : undefined}>
              {s}
            </li>
          ))}
        </ol>
      </header>
      {step === 'meet' && <MeetStep lesson={lesson} onDone={() => setStep('drill')} />}
      {step === 'drill' && <DrillStep lesson={lesson} onDone={finishWith('read')} />}
      {step === 'read' && <ReadStep lesson={lesson} onDone={finishWith('done')} />}
      {step === 'done' && <DoneStep lesson={lesson} tally={tally} />}
    </div>
  )
}
