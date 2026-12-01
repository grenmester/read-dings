import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { getLesson } from '../course/course'
import { TRICKS } from '../course/tricks'
import { loadProgress } from '../lib/progress'
import { readAll, renderAt } from '../test/render'

const TRICK_A = TRICKS.A

test.each(['/learn/99', '/learn/abc', '/learn/0'])('%s redirects home', (path) => {
  renderAt(path)
  expect(screen.getByRole('link', { name: /start lesson 1/ })).toBeInTheDocument()
})

test('lesson 1 can be completed end to end by keyboard and is saved', async () => {
  renderAt('/learn/1')
  expect(screen.getByText('victory hand')).toBeInTheDocument()
  await userEvent.keyboard('{Enter}')
  await readAll()
  expect(screen.getByText('lesson complete')).toBeInTheDocument()
  expect(loadProgress().completed).toContain(1)
  expect(screen.getByRole('link', { name: /next lesson/ })).toHaveAttribute('href', '/learn/2')
  await userEvent.click(within(screen.getByRole('list', { name: 'steps' })).getByRole('button', { name: 'practice' }))
  expect(screen.getByTestId('typing-area').dataset.text!.split(' ')).toHaveLength(25)
})

test('lesson tabs are meet, drill, read and practice, all clickable from the start', async () => {
  renderAt('/learn/5')
  const steps = screen.getByRole('list', { name: 'steps' })
  expect([...steps.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['meet', 'drill', 'read', 'practice'])
  await userEvent.click(screen.getByRole('button', { name: 'practice' }))
  expect(screen.getByTestId('typing-area')).toBeInTheDocument()
  expect(screen.getByText(/tab restart/)).toBeInTheDocument()
})

test('the practice link opens the lesson on its practice tab', () => {
  renderAt('/learn/5/practice')
  expect(screen.getByRole('button', { name: 'practice' })).toHaveAttribute('aria-current', 'step')
})

test('a wrong drill answer shows the correct letter', async () => {
  renderAt('/learn/2')
  await userEvent.keyboard('{Enter}z')
  expect(screen.getByText(/it's [AE]/)).toBeInTheDocument()
})

test('a wrong drill answer stays on the glyph until the right letter is typed', async () => {
  renderAt('/learn/2')
  await userEvent.keyboard('{Enter}')
  expect(screen.getByText('4 left')).toBeInTheDocument()
  const letter = document.querySelector('.drill-glyph')!.getAttribute('data-letter')!
  await userEvent.keyboard('zq')
  expect(screen.getByText('5 left')).toBeInTheDocument()
  expect(document.querySelector('.drill-glyph')!.getAttribute('data-letter')).toBe(letter)
  await userEvent.keyboard(letter.toLowerCase())
  expect(screen.getByText('4 left')).toBeInTheDocument()
  expect(screen.queryByText(/it's [AE]/)).not.toBeInTheDocument()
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

test('lesson 1 reads an easy phrase, then a hard one', async () => {
  renderAt('/learn/1')
  await userEvent.keyboard('{Enter}')
  const seen = await readAll()
  expect(seen).toHaveLength(2)
  expect(getLesson(1)!.phrases.easy).toContain(seen[0])
  expect(getLesson(1)!.phrases.hard).toContain(seen[1])
})

test('lesson 4 reads three phrases: O only first, every vowel so far by the last', async () => {
  renderAt('/learn/4')
  await userEvent.click(screen.getByRole('button', { name: 'read' }))
  const glyphsShown = () =>
    new Set([...document.querySelectorAll('[data-testid="typing-area"] [data-letter]')].map((el) => el.getAttribute('data-letter')))
  const texts: string[] = []
  for (let i = 0; i < 3; i++) {
    const text = screen.getByTestId('typing-area').dataset.text!
    if (i === 0) expect(glyphsShown()).toEqual(new Set(['O']))
    if (i === 2) expect(glyphsShown()).toEqual(new Set([...text].filter((c) => 'AEIO'.includes(c))))
    texts.push(text)
    await userEvent.keyboard(text.toLowerCase())
  }
  expect(getLesson(4)!.phrases.easy).toContain(texts[0])
  expect(getLesson(4)!.phrases.hard).toContain(texts[2])
  expect(screen.getByText('lesson complete')).toBeInTheDocument()
})

test('review lesson 7 reads six hard phrases', async () => {
  renderAt('/learn/7')
  await userEvent.click(screen.getByRole('button', { name: 'read' }))
  const seen = await readAll()
  expect(seen).toHaveLength(6)
  for (const p of seen) expect(getLesson(7)!.phrases.hard).toContain(p)
})

test('a wrong key in the read step is blocked', async () => {
  renderAt('/learn/1')
  await userEvent.keyboard('{Enter}')
  const text = screen.getByTestId('typing-area').dataset.text!
  const wrong = text[0] === 'Q' ? 'z' : 'q'
  await userEvent.keyboard(wrong)
  expect(screen.getByLabelText('type the text')).toHaveValue('')
})

test('steps are clickable: jump back to drill from read', async () => {
  renderAt('/learn/2')
  await userEvent.click(screen.getByRole('button', { name: 'read' }))
  expect(screen.getByTestId('typing-area')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'drill' }))
  expect(screen.getByLabelText('type the letter')).toBeInTheDocument()
})

test('clicking drill while drilling starts a fresh drill', async () => {
  renderAt('/learn/2')
  await userEvent.keyboard('{Enter}')
  await userEvent.keyboard('e')
  expect(screen.getByText('3 left')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'drill' }))
  expect(screen.getByText('4 left')).toBeInTheDocument()
})

test('enter after clicking a step continues instead of re-clicking it', async () => {
  renderAt('/learn/2')
  await userEvent.click(screen.getByRole('button', { name: 'meet' }))
  await userEvent.keyboard('{Enter}')
  expect(screen.getByLabelText('type the letter')).toBeInTheDocument()
})

test('enter on a focused step button goes to that step, not the page shortcut', async () => {
  renderAt('/learn/1')
  await userEvent.keyboard('{Enter}')
  await readAll()
  expect(screen.getByText('lesson complete')).toBeInTheDocument()
  screen.getByRole('button', { name: 'meet' }).focus()
  await userEvent.keyboard('{Enter}')
  expect(screen.getByText('meet the new glyph')).toBeInTheDocument()
  expect(screen.getByText('lesson 1 · A')).toBeInTheDocument()
})

async function finishDrill(wrongFirst = false) {
  let first = true
  while (!screen.queryByText(/ right · /)) {
    const letter = document.querySelector('.drill-glyph')!.getAttribute('data-letter')!
    if (wrongFirst && first) {
      await userEvent.keyboard('?')
      first = false
    }
    await userEvent.keyboard(letter.toLowerCase())
  }
}

test('the drill ends with a results screen', async () => {
  renderAt('/learn/2')
  await userEvent.keyboard('{Enter}')
  await finishDrill()
  expect(screen.getByText('4 of 4 right · 100%')).toBeInTheDocument()
  await userEvent.keyboard('{Enter}')
  expect(screen.getByTestId('typing-area')).toBeInTheDocument()
})

test('drill again from the results screen starts a fresh drill', async () => {
  renderAt('/learn/2')
  await userEvent.keyboard('{Enter}')
  await finishDrill()
  await userEvent.click(screen.getByRole('button', { name: /drill again/ }))
  expect(screen.getByText('4 left')).toBeInTheDocument()
})

test('reading ends with a score and a recap, and a good score points to the next lesson', async () => {
  renderAt('/learn/1')
  await userEvent.keyboard('{Enter}')
  await readAll()
  expect(screen.getByText('100% of glyphs right first try')).toBeInTheDocument()
  expect(screen.queryByText(/worth a practice round/)).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: /next lesson ↵/ })).toBeInTheDocument()
  expect(screen.getByText('you can now read 1 of 26 glyphs')).toBeInTheDocument()
  expect(screen.queryByText('worth another look')).not.toBeInTheDocument()
  expect(screen.getByText(TRICK_A)).toBeInTheDocument()
})

test('missed glyphs show up as worth another look', async () => {
  renderAt('/learn/1')
  await userEvent.keyboard('{Enter}')
  const text = screen.getByTestId('typing-area').dataset.text!
  const firstA = text.indexOf('A')
  await userEvent.keyboard(text.slice(0, firstA).toLowerCase() + 'q')
  await readAll()
  expect(screen.getByText('worth another look')).toBeInTheDocument()
})

test('misses from a drill you redo still show in the recap', async () => {
  renderAt('/learn/2')
  await userEvent.keyboard('{Enter}')
  await finishDrill(true)
  expect(screen.getByText(/^\d+ of 5 right/)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: /drill again/ }))
  await finishDrill()
  await userEvent.keyboard('{Enter}')
  await readAll()
  expect(screen.getByText('worth another look')).toBeInTheDocument()
})

test('a low reading score suggests practice, and enter goes there', async () => {
  renderAt('/learn/1')
  await userEvent.keyboard('{Enter}')
  for (let area = screen.queryByTestId('typing-area'); area; area = screen.queryByTestId('typing-area')) {
    // Miss every A once before typing it.
    for (const c of area.dataset.text!) await userEvent.keyboard(c === 'A' ? 'qa' : c === ' ' ? ' ' : c.toLowerCase())
  }
  expect(screen.getByText('0% of glyphs right first try')).toBeInTheDocument()
  expect(screen.getByText(/worth a practice round before moving on/)).toBeInTheDocument()
  await userEvent.keyboard('{Enter}')
  expect(screen.getByRole('button', { name: 'practice' })).toHaveAttribute('aria-current', 'step')
})

test('a lesson can be marked complete and not complete from the meet step', async () => {
  renderAt('/learn/3')
  await userEvent.click(screen.getByRole('button', { name: 'mark lesson complete' }))
  expect(loadProgress().completed).toEqual([3])
  await userEvent.click(screen.getByRole('button', { name: 'lessons' }))
  expect(screen.getByRole('link', { name: 'lesson 3: I (done)' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'mark not complete' }))
  expect(loadProgress().completed).toEqual([])
  expect(screen.getByRole('link', { name: 'lesson 3: I' })).toBeInTheDocument()
})

test('reset progress asks first, then clears every lesson', async () => {
  renderAt('/learn/1')
  await userEvent.keyboard('{Enter}')
  await readAll()
  await userEvent.click(screen.getByRole('button', { name: 'meet' }))
  await userEvent.click(screen.getByRole('button', { name: 'reset all progress' }))
  expect(loadProgress().completed).toEqual([1])
  await userEvent.click(screen.getByRole('button', { name: 'cancel' }))
  await userEvent.click(screen.getByRole('button', { name: 'reset all progress' }))
  await userEvent.click(screen.getByRole('button', { name: 'yes, reset' }))
  expect(loadProgress().completed).toEqual([])
  expect(screen.getByRole('button', { name: 'mark lesson complete' })).toBeInTheDocument()
})

test('enter after clicking mark lesson complete continues instead of undoing it', async () => {
  renderAt('/learn/3')
  await userEvent.click(screen.getByRole('button', { name: 'mark lesson complete' }))
  await userEvent.keyboard('{Enter}')
  expect(loadProgress().completed).toEqual([3])
  expect(screen.getByLabelText('type the letter')).toBeInTheDocument()
})
