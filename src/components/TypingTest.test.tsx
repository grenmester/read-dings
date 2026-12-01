import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { toSegments } from '../lib/dings'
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
