import { useCallback, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { hasDrill, lessonFromParam } from '../course/course'
import type { Lesson } from '../course/types'
import { mergeTallies, type GlyphTally } from '../lib/typing'
import LessonSidebar from '../components/LessonSidebar'
import { useKey } from '../lib/useKey'
import { usePageTitle } from '../lib/usePageTitle'
import DrillStep from './lesson/DrillStep'
import MeetStep from './lesson/MeetStep'
import PracticeStep from './lesson/PracticeStep'
import ReadResults from './lesson/ReadResults'
import ReadStep from './lesson/ReadStep'

const STEPS = ['meet', 'drill', 'read', 'practice'] as const
type Step = (typeof STEPS)[number]

export default function LessonPage({ initialStep = 'meet' }: { initialStep?: Step }) {
  const lesson = lessonFromParam(useParams().id)
  if (!lesson) return <Navigate to="/learn" replace />
  // Remount per lesson (and per entry point) so "next lesson" starts fresh.
  return <LessonFlow key={`${lesson.id}:${initialStep}`} lesson={lesson} initialStep={initialStep} />
}

function LessonFlow({ lesson, initialStep }: { lesson: Lesson; initialStep: Step }) {
  usePageTitle(`lesson ${lesson.id}: ${lesson.title}`)
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>(initialStep)
  const [tally, setTally] = useState<GlyphTally>({})
  const [readTally, setReadTally] = useState<GlyphTally | null>(null)
  // Bumped on every visit to a step so clicking it again starts it fresh.
  const [run, setRun] = useState(0)
  // Bumped when progress changes so the sidebar's checkmarks update.
  const [, setProgressVersion] = useState(0)
  const onProgress = useCallback(() => setProgressVersion((v) => v + 1), [])
  const steps = hasDrill(lesson) ? STEPS : STEPS.filter((s) => s !== 'drill')

  const goTo = (next: Step) => {
    setRun((r) => r + 1)
    setReadTally(null)
    setStep(next)
  }

  useKey('Escape', () => navigate('/learn'))

  return (
    <div className="lesson">
      <header className="lesson-header">
        <span className="lesson-title-row">
          <LessonSidebar currentId={lesson.id} />
          <h1 className="lesson-heading">
            lesson {lesson.id} · {lesson.title}
          </h1>
        </span>
        <ol className="steps" aria-label="steps">
          {steps.map((s) => (
            <li key={s}>
              <button
                type="button"
                className={s === step ? 'current' : undefined}
                aria-current={s === step ? 'step' : undefined}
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
      {step === 'meet' && <MeetStep key={run} lesson={lesson} onDone={() => goTo(steps[1])} onProgress={onProgress} />}
      {step === 'drill' && (
        <DrillStep
          key={run}
          lesson={lesson}
          onDone={(more) => {
            setTally((t) => mergeTallies(t, more))
            goTo('read')
          }}
          onAgain={(more) => {
            // Keep this attempt's misses for the recap, then start over.
            setTally((t) => mergeTallies(t, more))
            goTo('drill')
          }}
        />
      )}
      {step === 'read' && !readTally && (
        <ReadStep
          key={run}
          lesson={lesson}
          onDone={(more) => {
            setTally((t) => mergeTallies(t, more))
            setReadTally(more)
          }}
        />
      )}
      {step === 'read' && readTally && (
        <ReadResults
          lesson={lesson}
          readTally={readTally}
          tally={tally}
          onPractice={() => goTo('practice')}
          onProgress={onProgress}
        />
      )}
      {step === 'practice' && <PracticeStep key={run} lesson={lesson} />}
    </div>
  )
}
