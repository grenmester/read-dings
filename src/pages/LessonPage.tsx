import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { hasDrill, lessonFromParam } from '../course/course'
import type { Lesson } from '../course/types'
import { mergeTallies, type GlyphTally } from '../lib/typing'
import LessonSidebar from '../components/LessonSidebar'
import { useKey } from '../lib/useKey'
import DoneStep from './lesson/DoneStep'
import DrillStep from './lesson/DrillStep'
import MeetStep from './lesson/MeetStep'
import ReadStep from './lesson/ReadStep'

const STEPS = ['meet', 'drill', 'read', 'done'] as const
type Step = (typeof STEPS)[number]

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
  const [readDone, setReadDone] = useState(false)
  // Bumped on every visit to a step so clicking it again starts it fresh.
  const [run, setRun] = useState(0)
  const steps = hasDrill(lesson) ? STEPS : STEPS.filter((s) => s !== 'drill')

  const goTo = (next: Step) => {
    setRun((r) => r + 1)
    setStep(next)
  }

  useKey('Escape', () => navigate('/'))

  const finishWith = (next: Step) => (more: GlyphTally) => {
    setTally((t) => mergeTallies(t, more))
    if (next === 'done') setReadDone(true)
    goTo(next)
  }

  return (
    <div className="lesson">
      <header className="lesson-header">
        <span className="lesson-title-row">
          <LessonSidebar currentId={lesson.id} />
          <span>
            lesson {lesson.id} · {lesson.title}
          </span>
        </span>
        <ol className="steps" aria-label="steps">
          {steps.map((s) => (
            <li key={s}>
              <button
                type="button"
                className={s === step ? 'current' : undefined}
                aria-current={s === step ? 'step' : undefined}
                disabled={s === 'done' && !readDone}
                onClick={(e) => {
                  // After a mouse click, drop focus so a later Enter means "continue".
                  if (e.detail > 0) e.currentTarget.blur()
                  goTo(s)
                }}
              >
                {s}
              </button>
            </li>
          ))}
        </ol>
      </header>
      {step === 'meet' && <MeetStep key={run} lesson={lesson} onDone={() => goTo(steps[1])} />}
      {step === 'drill' && <DrillStep key={run} lesson={lesson} onDone={finishWith('read')} onAgain={(tally) => {
            // Keep this attempt's misses for the recap, then start over.
            setTally((t) => mergeTallies(t, tally))
            goTo('drill')
          }} />}
      {step === 'read' && <ReadStep key={run} lesson={lesson} onDone={finishWith('done')} />}
      {step === 'done' && <DoneStep lesson={lesson} tally={tally} />}
    </div>
  )
}
