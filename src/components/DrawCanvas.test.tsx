import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import DrawCanvas from './DrawCanvas'

function fakeContext() {
  const ctx = {
    scale: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    strokeStyle: '',
  }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as unknown as CanvasRenderingContext2D)
  return ctx
}

afterEach(() => {
  vi.restoreAllMocks()
  document.documentElement.style.removeProperty('--fg')
})

test('strokes use the current theme color, even after a theme change', () => {
  const ctx = fakeContext()
  render(<DrawCanvas />)
  document.documentElement.style.setProperty('--fg', '#abcdef')
  fireEvent.pointerDown(screen.getByLabelText('drawing area'), { button: 0, clientX: 5, clientY: 5 })
  expect(ctx.strokeStyle).toBe('#abcdef')
  expect(ctx.stroke).toHaveBeenCalled()
})

test('right-click does not draw', () => {
  const ctx = fakeContext()
  render(<DrawCanvas />)
  fireEvent.pointerDown(screen.getByLabelText('drawing area'), { button: 2, clientX: 5, clientY: 5 })
  fireEvent.pointerMove(screen.getByLabelText('drawing area'), { button: 2, clientX: 9, clientY: 9 })
  expect(ctx.stroke).not.toHaveBeenCalled()
})
