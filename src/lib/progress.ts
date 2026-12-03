import { COURSE } from '../content/course'
import { readJson, writeJson } from './storage'
import { storageKey } from '../content/site'

export interface Progress {
  completed: number[]
}

const KEY = storageKey('progress')
const lessonIds = new Set(COURSE.map((l) => l.id))

export function loadProgress(): Progress {
  const data = readJson(KEY) as { completed?: unknown } | null
  const completed = Array.isArray(data?.completed) ? data.completed : []
  return { completed: [...new Set(completed.filter((id): id is number => lessonIds.has(id as number)))] }
}

export function markComplete(id: number): Progress {
  const { completed } = loadProgress()
  const next = { completed: completed.includes(id) ? completed : [...completed, id] }
  writeJson(KEY, next)
  return next
}

export function markIncomplete(id: number): Progress {
  const next = { completed: loadProgress().completed.filter((done) => done !== id) }
  writeJson(KEY, next)
  return next
}

export function resetProgress(): Progress {
  const next = { completed: [] }
  writeJson(KEY, next)
  return next
}

/** First lesson not yet completed; the last lesson once everything is done. */
export function nextLessonId(progress: Progress): number {
  const done = new Set(progress.completed)
  return COURSE.find((l) => !done.has(l.id))?.id ?? COURSE[COURSE.length - 1].id
}
