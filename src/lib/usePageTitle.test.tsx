import { expect, test } from 'vitest'
import { renderAt } from '../test/render'

test.each([
  ['/', 'read-dings · learn to read dings'],
  ['/learn', 'lessons · read-dings'],
  ['/learn/3', 'lesson 3: I · read-dings'],
  ['/learn/3/practice', 'lesson 3: I · read-dings'],
  ['/flashcards', 'flashcards · read-dings'],
  ['/draw', 'draw · read-dings'],
  ['/type', 'typing test · read-dings'],
  ['/convert', 'convert text to dings · read-dings'],
])('%s has the title "%s"', (path, title) => {
  renderAt(path)
  expect(document.title).toBe(title)
})

test('each page points search engines at its own address', () => {
  document.head.insertAdjacentHTML('beforeend', '<link rel="canonical" href="https://read-dings.vercel.app/" />')
  renderAt('/type')
  expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute('href', 'https://read-dings.vercel.app/type')
})
