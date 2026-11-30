import { useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import LessonSidebar from '../components/LessonSidebar'
import TypingArea from '../components/TypingArea'
import { lessonFromParam, priorByRecency } from '../course/course'
import type { Lesson } from '../course/types'
import { rampSegments } from '../lib/dings'
import { accuracy, charStates, wpm } from '../lib/typing'
import { useKey } from '../lib/useKey'
import { pickWords } from '../lib/words'

const WORD_COUNT = 25

interface Result {
  wpm: number
  accuracy: number
}

export default function PracticePage() {
  const lesson = lessonFromParam(useParams().id)
  if (!lesson) return <Navigate to="/" replace />
  return <Practice key={lesson.id} lesson={lesson} />
}

function Practice({ lesson }: { lesson: Lesson }) {
  const navigate = useNavigate()
  const targets = new Set(lesson.targets)
  const newWords = () => pickWords(targets, WORD_COUNT, Math.random)
  const [run, setRun] = useState(0)
  const [words, setWords] = useState(newWords)
  const text = words.join(' ')
  // Earlier glyphs join word by word, so the run gets harder as it goes.
  const segments = rampSegments(words, lesson.targets, priorByRecency(lesson.id))
  const [result, setResult] = useState<Result | null>(null)
  const started = useRef(0)

  const restart = () => {
    setWords(newWords())
    setResult(null)
    setRun((r) => r + 1)
  }

  useKey('Escape', () => navigate(`/learn/${lesson.id}`))
  useKey('Tab', (e) => {
    // Only hijack Tab while typing or on the results, so keyboard navigation still works elsewhere.
    const typing = document.activeElement?.classList.contains('typing-input')
    if (!typing && !result) return
    e.preventDefault()
    restart()
  })

  const onComplete = (typed: string) => {
    const correct = charStates(text, typed).filter((s) => s === 'correct').length
    setResult({ wpm: wpm(correct, Date.now() - started.current), accuracy: accuracy(text, typed) })
  }

  return (
    <div className="practice">
      <header className="lesson-header">
        <span className="lesson-title-row">
          <LessonSidebar currentId={lesson.id} />
          <span>lesson {lesson.id} practice</span>
        </span>
        <span>tab restart · esc back to lesson</span>
      </header>
      {result ? (
        <div className="results" aria-live="polite">
          <div>
            <strong>{result.wpm}</strong>
            <span>wpm</span>
          </div>
          <div>
            <strong>{Math.round(result.accuracy * 100)}%</strong>
            <span>accuracy</span>
          </div>
          <button type="button" className="primary-button" onClick={restart}>
            restart ⇥
          </button>
        </div>
      ) : (
        <TypingArea
          key={run}
          text={text}
          targets={targets}
          segments={segments}
          onComplete={onComplete}
          onFirstKey={() => (started.current = Date.now())}
          autoFocus
        />
      )}
    </div>
  )
}
