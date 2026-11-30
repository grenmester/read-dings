import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { getLesson } from '../course/course'
import { loadProgress } from '../lib/progress'
import { renderAt } from '../test/render'

test.each(['/learn/99', '/learn/abc', '/learn/0'])('%s redirects home', (path) => {
  renderAt(path)
  expect(screen.getByRole('link', { name: /start lesson 1/ })).toBeInTheDocument()
})

test('lesson 1 can be completed end to end by keyboard and is saved', async () => {
  renderAt('/learn/1')
  expect(screen.getByText('victory hand')).toBeInTheDocument()
  await userEvent.keyboard('{Enter}')
  for (let i = 0; i < 5; i++) {
    const text = screen.getByTestId('typing-area').dataset.text!
    await userEvent.keyboard(text.toLowerCase())
  }
  expect(screen.getByText('lesson complete')).toBeInTheDocument()
  expect(loadProgress().completed).toContain(1)
  expect(screen.getByRole('link', { name: /next lesson/ })).toHaveAttribute('href', '/learn/2')
  expect(screen.getByRole('link', { name: /practice this lesson/ })).toHaveAttribute('href', '/learn/1/practice')
})

test('a wrong drill answer shows the correct letter', async () => {
  renderAt('/learn/2')
  await userEvent.keyboard('{Enter}z')
  expect(screen.getByText(/it's [AE]/)).toBeInTheDocument()
})

test('family lessons show the look-alike glyph learned earlier', () => {
  renderAt('/learn/9')
  expect(screen.getByText(/you know this one/)).toBeInTheDocument()
  expect(screen.getByText('pointing left')).toBeInTheDocument()
})

test('escape leaves the lesson', async () => {
  renderAt('/learn/2')
  await userEvent.keyboard('{Escape}')
  expect(screen.getByRole('link', { name: /start lesson 1/ })).toBeInTheDocument()
})

test('drill shows a tap hint when its input loses focus', async () => {
  renderAt('/learn/2')
  await userEvent.keyboard('{Enter}')
  expect(screen.queryByText(/tap here to type/)).not.toBeInTheDocument()
  screen.getByLabelText('type the letter').blur()
  expect(await screen.findByText(/tap here to type/)).toBeInTheDocument()
})

test('lesson 1 skips the drill and goes straight to reading', async () => {
  renderAt('/learn/1')
  expect(screen.queryByText('drill')).not.toBeInTheDocument()
  await userEvent.keyboard('{Enter}')
  expect(screen.getByTestId('typing-area')).toBeInTheDocument()
})

test('lesson 2 still has a drill', async () => {
  renderAt('/learn/2')
  expect(screen.getByText('drill')).toBeInTheDocument()
  await userEvent.keyboard('{Enter}')
  expect(screen.getByLabelText('type the letter')).toBeInTheDocument()
})

test('read step uses anchors, then two easy, then two hard phrases', async () => {
  renderAt('/learn/1')
  await userEvent.keyboard('{Enter}')
  const lesson = getLesson(1)!
  const seen: string[] = []
  for (let i = 0; i < 5; i++) {
    const text = screen.getByTestId('typing-area').dataset.text!
    seen.push(text)
    await userEvent.keyboard(text.toLowerCase())
  }
  expect(seen[0]).toBe(lesson.anchorWords.join(' '))
  expect(lesson.phrases.easy).toEqual(expect.arrayContaining(seen.slice(1, 3)))
  expect(lesson.phrases.hard).toEqual(expect.arrayContaining(seen.slice(3, 5)))
})

test('a wrong key in the read step is blocked', async () => {
  renderAt('/learn/1')
  await userEvent.keyboard('{Enter}')
  const text = screen.getByTestId('typing-area').dataset.text!
  const wrong = text[0] === 'Q' ? 'z' : 'q'
  await userEvent.keyboard(wrong)
  expect(screen.getByLabelText('type the text')).toHaveValue('')
})
