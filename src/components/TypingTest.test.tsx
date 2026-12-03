import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { toSegments } from '../lib/segments'
import TypingTest from './TypingTest'

const TEXT = 'CAB DAB FAB GAB HAB JAB'

test('a timed test ends when time runs out and scores what was typed', async () => {
  render(
    <TypingTest
      text={TEXT}
      segments={toSegments(TEXT, new Set())}
      onRestart={() => {}}
      timeLimit={1}
      resultActions={(r) => <p>shared {r.wpm} wpm</p>}
    />,
  )
  expect(screen.getByTestId('live-stats')).toHaveTextContent(/^$/)
  await userEvent.keyboard('cab')
  expect(screen.getByTestId('live-stats')).toHaveTextContent(/^1s left$/)
  expect(await screen.findByText('accuracy', {}, { timeout: 2500 })).toBeInTheDocument()
  expect(screen.getByText('100%')).toBeInTheDocument()
  expect(screen.getByText(/^shared \d+ wpm$/)).toBeInTheDocument()
})

test('finishing every word before time is up ends a timed test too', async () => {
  render(<TypingTest text="CAB" segments={toSegments('CAB', new Set())} onRestart={() => {}} timeLimit={30} />)
  await userEvent.keyboard('cab')
  expect(screen.getByText('accuracy')).toBeInTheDocument()
})

test('a timed test ends on time even while typing keeps going, and scores only what fit', () => {
  vi.useFakeTimers()
  try {
    render(<TypingTest text={TEXT} segments={toSegments(TEXT, new Set())} onRestart={() => {}} timeLimit={1} />)
    const input = screen.getByLabelText('type the text')
    // A key every 200 ms, faster than the clock ticks, for longer than the limit.
    for (let i = 1; i <= 12 && !screen.queryByText('accuracy'); i++) {
      fireEvent.change(input, { target: { value: TEXT.slice(0, i).toLowerCase() } })
      act(() => vi.advanceTimersByTime(200))
    }
    expect(screen.getByText('accuracy')).toBeInTheDocument()
    // 5 characters fit in the second (60 wpm); scoring all 12 would be 144.
    expect(Number(document.querySelector('.results strong')!.textContent)).toBeLessThanOrEqual(60)
  } finally {
    vi.useRealTimers()
  }
})

test('a lines limit shows the text through a window of that many lines', () => {
  render(<TypingTest text={TEXT} segments={toSegments(TEXT, new Set())} onRestart={() => {}} lines={3} />)
  const win = document.querySelector('.typing-window') as HTMLElement
  expect(win).not.toBeNull()
  expect(win.style.getPropertyValue('--lines')).toBe('3')
})

test('after a test, the text stays where it was, mistakes marked, and takes no more typing', async () => {
  render(<TypingTest text={TEXT} segments={toSegments(TEXT, new Set(['A']))} onRestart={() => {}} timeLimit={30} />)
  await userEvent.keyboard('cxb dab fab gab hab jab')
  expect(screen.getByText('accuracy')).toBeInTheDocument()
  const area = screen.getByTestId('typing-area')
  expect(area.querySelectorAll('.cell.wrong')).toHaveLength(1)
  const input = screen.getByLabelText('type the text')
  expect(input).toHaveAttribute('readonly')
  expect(screen.queryByText(/click or tap here to type/)).not.toBeInTheDocument()
})

test('a timed test that ends early still shows the words that were not reached', () => {
  vi.useFakeTimers()
  try {
    render(<TypingTest text={TEXT} segments={toSegments(TEXT, new Set())} onRestart={() => {}} timeLimit={1} />)
    fireEvent.change(screen.getByLabelText('type the text'), { target: { value: 'cab da' } })
    act(() => vi.advanceTimersByTime(1100))
    expect(screen.getByText('accuracy')).toBeInTheDocument()
    const area = screen.getByTestId('typing-area')
    expect(area.querySelectorAll('.cell')).toHaveLength(TEXT.length)
    expect(area.querySelectorAll('.cell.correct')).toHaveLength(6)
    fireEvent.change(screen.getByLabelText('type the text'), { target: { value: 'cab dab' } })
    expect(area.querySelectorAll('.cell.correct')).toHaveLength(6)
  } finally {
    vi.useRealTimers()
  }
})
