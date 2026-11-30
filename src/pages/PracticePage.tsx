import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import LessonSidebar from '../components/LessonSidebar'
import TypingTest from '../components/TypingTest'
import { lessonFromParam, priorByRecency } from '../course/course'
import type { Lesson } from '../course/types'
import { rampSegments } from '../lib/dings'
import { useKey } from '../lib/useKey'
import { pickWords } from '../lib/words'

const WORD_COUNT = 25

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
  const restart = () => {
    setWords(newWords())
    setRun((r) => r + 1)
  }

  useKey('Escape', () => navigate(`/learn/${lesson.id}`))

  return (
    <div className="practice">
      <header className="lesson-header">
        <span className="lesson-title-row">
          <LessonSidebar currentId={lesson.id} />
          <span>lesson {lesson.id} practice</span>
        </span>
        <span>tab restart · esc back to lesson</span>
      </header>
      <TypingTest key={run} text={text} segments={segments} onRestart={restart} />
    </div>
  )
}
