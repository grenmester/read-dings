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
  expect(done).toHaveBeenCalledWith('cab')
})

test('enter completes early once something is typed', async () => {
  const done = vi.fn()
  render(<TypingArea text="CAB" targets={new Set()} onComplete={done} autoFocus />)
  await userEvent.keyboard('{Enter}')
  expect(done).not.toHaveBeenCalled()
  await userEvent.keyboard('c{Enter}')
  expect(done).toHaveBeenCalledWith('c')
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
