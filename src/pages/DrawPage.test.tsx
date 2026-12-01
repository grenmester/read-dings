import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderAt } from '../test/render'

const prompt = () => screen.getByTestId('draw-prompt').textContent!
const scribble = () => fireEvent.pointerDown(screen.getByLabelText('drawing area'), { button: 0, clientX: 4, clientY: 4 })

test('reveal shows the glyph, then got it moves on and counts', async () => {
  renderAt('/draw')
  const first = prompt()
  expect(screen.queryByTestId('reveal-glyph')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /got it/ })).not.toBeInTheDocument()
  scribble()
  await userEvent.click(screen.getByRole('button', { name: /reveal/ }))
  expect(screen.getByTestId('reveal-glyph')).toHaveAttribute('data-letter', first)
  await userEvent.click(screen.getByRole('button', { name: /got it/ }))
  expect(screen.queryByTestId('reveal-glyph')).not.toBeInTheDocument()
  expect(screen.getByText('1 / 1 right')).toBeInTheDocument()
})

test('keyboard: space reveals, y marks got it, n marks a miss, and the best streak is kept', async () => {
  renderAt('/draw')
  scribble()
  await userEvent.keyboard(' y')
  scribble()
  await userEvent.keyboard(' y')
  scribble()
  await userEvent.keyboard(' n')
  expect(screen.getByText('2 / 3 right')).toBeInTheDocument()
  expect(screen.getByText('streak 0')).toBeInTheDocument()
  expect(screen.getByText('best 2')).toBeInTheDocument()
})

test('keyboard: space reveals, n marks a miss', async () => {
  renderAt('/draw')
  scribble()
  await userEvent.keyboard(' ')
  expect(screen.getByTestId('reveal-glyph')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'got it (y)' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'missed it (n)' })).toBeInTheDocument()
  await userEvent.keyboard('n')
  expect(screen.getByText('0 / 1 right')).toBeInTheDocument()
  expect(screen.queryByTestId('reveal-glyph')).not.toBeInTheDocument()
})

test('marking keys do nothing before reveal', async () => {
  renderAt('/draw')
  await userEvent.keyboard('y')
  expect(screen.getByText('0 / 0 right')).toBeInTheDocument()
})

test('has a drawing canvas that blocks touch scrolling', () => {
  renderAt('/draw')
  expect(screen.getByLabelText('drawing area')).toHaveClass('draw-canvas')
  expect(screen.getByRole('button', { name: /clear/ })).toBeInTheDocument()
})

test('shortcuts with cmd or ctrl belong to the browser', async () => {
  renderAt('/draw')
  scribble()
  await userEvent.keyboard(' ')
  await userEvent.keyboard('{Meta>}y{/Meta}')
  await userEvent.keyboard('{Control>}n{/Control}')
  expect(screen.getByText('0 / 0 right')).toBeInTheDocument()
})

test('clicking the letter set that is already on keeps the session', async () => {
  renderAt('/draw')
  scribble()
  await userEvent.keyboard(' ')
  await userEvent.keyboard('y')
  await userEvent.click(screen.getByRole('button', { name: 'all A–Z' }))
  expect(screen.getByText('1 / 1 right')).toBeInTheDocument()
})

test('reveal waits until something is drawn, and clearing resets that', async () => {
  renderAt('/draw')
  expect(screen.getByRole('button', { name: /reveal/ })).toBeDisabled()
  await userEvent.keyboard(' ')
  expect(screen.queryByTestId('reveal-glyph')).not.toBeInTheDocument()
  scribble()
  expect(screen.getByRole('button', { name: /reveal/ })).toBeEnabled()
  await userEvent.click(screen.getByRole('button', { name: /clear/ }))
  expect(screen.getByRole('button', { name: /reveal/ })).toBeDisabled()
})
