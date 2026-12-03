import { afterEach, expect, test, vi } from 'vitest'
import { COURSE } from '../content/course'
import { loadProgress, markComplete, nextLessonId } from './progress'

afterEach(() => vi.restoreAllMocks())

test('missing progress is empty', () => {
  expect(loadProgress()).toEqual({ completed: [] })
})

test('corrupt JSON yields empty progress', () => {
  localStorage.setItem('read-dings:progress', '{oops')
  expect(loadProgress()).toEqual({ completed: [] })
})

test('wrong-shaped data yields empty progress', () => {
  localStorage.setItem('read-dings:progress', JSON.stringify({ completed: 'yes' }))
  expect(loadProgress()).toEqual({ completed: [] })
})

test('throwing storage yields empty progress and markComplete does not throw', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('denied')
  })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('denied')
  })
  expect(loadProgress()).toEqual({ completed: [] })
  expect(() => markComplete(3)).not.toThrow()
})

test('markComplete persists and dedupes', () => {
  markComplete(2)
  expect(markComplete(2)).toEqual({ completed: [2] })
  expect(loadProgress()).toEqual({ completed: [2] })
})

test('unknown lesson ids are dropped', () => {
  localStorage.setItem('read-dings:progress', JSON.stringify({ completed: [2, 99] }))
  expect(loadProgress()).toEqual({ completed: [2] })
})

test('nextLessonId', () => {
  expect(nextLessonId({ completed: [] })).toBe(1)
  expect(nextLessonId({ completed: [1, 2, 4] })).toBe(3)
  expect(nextLessonId({ completed: COURSE.map((l) => l.id) })).toBe(17)
})
