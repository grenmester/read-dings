import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import TypingArea from './TypingArea'

test('input disables phone autocorrect and focuses on tap', async () => {
  render(<TypingArea text="CAB" targets={new Set(['A'])} onComplete={() => {}} />)
  const input = screen.getByLabelText('type the text')
  expect(input).toHaveAttribute('autocorrect', 'off')
  expect(input).toHaveAttribute('autocapitalize', 'off')
  expect(input).toHaveAttribute('spellcheck', 'false')
  await userEvent.click(screen.getByTestId('typing-area'))
  expect(input).toHaveFocus()
})

test('completes with lowercase input', async () => {
  const done = vi.fn()
  render(<TypingArea text="CAB" targets={new Set(['A'])} onComplete={done} autoFocus />)
  await userEvent.keyboard('cab')
  expect(done).toHaveBeenCalledTimes(1)
  expect(done).toHaveBeenCalledWith('cab', [])
})

test('enter completes early once something is typed', async () => {
  const done = vi.fn()
  render(<TypingArea text="CAB" targets={new Set()} onComplete={done} autoFocus />)
  await userEvent.keyboard('{Enter}')
  expect(done).not.toHaveBeenCalled()
  await userEvent.keyboard('c{Enter}')
  expect(done).toHaveBeenCalledWith('c', [])
})

test('backspace at start is a no-op; overtyping is capped', async () => {
  render(<TypingArea text="HI" targets={new Set()} onComplete={() => {}} autoFocus />)
  const input = screen.getByLabelText('type the text')
  await userEvent.keyboard('{Backspace}')
  expect(input).toHaveValue('')
  await userEvent.keyboard('hxxxxxxxxxxx')
  expect((input as HTMLInputElement).value.length).toBeLessThanOrEqual(7)
})

test('shows live states and fires onFirstKey once', async () => {
  const first = vi.fn()
  const { container } = render(
    <TypingArea text="CAB" targets={new Set(['A'])} onComplete={() => {}} onFirstKey={first} autoFocus />,
  )
  await userEvent.keyboard('cx')
  expect(first).toHaveBeenCalledTimes(1)
  expect(container.querySelectorAll('.cell.correct')).toHaveLength(1)
  expect(container.querySelectorAll('.cell.wrong')).toHaveLength(1)
})

test('strict mode rejects wrong keys and completes only when correct', async () => {
  const done = vi.fn()
  render(<TypingArea text="CAB" targets={new Set(['A'])} onComplete={done} strict autoFocus />)
  const input = screen.getByLabelText('type the text')
  await userEvent.keyboard('cx')
  expect(input).toHaveValue('c')
  await userEvent.keyboard('{Enter}')
  expect(done).not.toHaveBeenCalled()
  await userEvent.keyboard('ab')
  expect(done).toHaveBeenCalledWith('cab', [0, 1, 0])
})

test('strict mode shows the letter after two misses on a glyph', async () => {
  const { container } = render(
    <TypingArea text="CAB" targets={new Set(['A'])} onComplete={() => {}} strict autoFocus />,
  )
  await userEvent.keyboard('cx')
  expect(container.querySelector('.cell .hint')).toBeNull()
  await userEvent.keyboard('x')
  expect(container.querySelector('.cell .hint')).toHaveTextContent('A')
})

test('strict mode backspace is a no-op', async () => {
  render(<TypingArea text="CAB" targets={new Set()} onComplete={() => {}} strict autoFocus />)
  await userEvent.keyboard('c{Backspace}')
  expect(screen.getByLabelText('type the text')).toHaveValue('c')
})

test('strict mode accepts a pasted or replaced value only up to the first wrong char', async () => {
  render(<TypingArea text="CAB" targets={new Set()} onComplete={() => {}} strict autoFocus />)
  await userEvent.paste('cxb')
  expect(screen.getByLabelText('type the text')).toHaveValue('c')
})

test('the hint disappears once the glyph is typed correctly', async () => {
  const { container } = render(
    <TypingArea text="CAB" targets={new Set(['A', 'B'])} onComplete={() => {}} strict autoFocus />,
  )
  await userEvent.keyboard('cxx')
  expect(container.querySelector('.cell .hint')).toHaveTextContent('A')
  await userEvent.keyboard('a')
  expect(container.querySelector('.cell .hint')).toBeNull()
  await userEvent.keyboard('x')
  expect(container.querySelector('.cell .hint')).toBeNull()
})

test('backspacing to empty does not restart the clock', async () => {
  const onFirstKey = vi.fn()
  render(<TypingArea text="CAB" targets={new Set()} onComplete={() => {}} onFirstKey={onFirstKey} autoFocus />)
  await userEvent.keyboard('c{Backspace}c')
  expect(onFirstKey).toHaveBeenCalledTimes(1)
})
