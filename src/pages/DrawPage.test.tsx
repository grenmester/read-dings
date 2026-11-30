import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderAt } from '../test/render'

const prompt = () => screen.getByTestId('draw-prompt').textContent!

test('reveal shows the glyph, then got it moves on and counts', async () => {
  renderAt('/draw')
  const first = prompt()
  expect(screen.queryByTestId('reveal-glyph')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /got it/ })).not.toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: /reveal/ }))
  expect(screen.getByTestId('reveal-glyph')).toHaveAttribute('data-letter', first)
  await userEvent.click(screen.getByRole('button', { name: /got it/ }))
  expect(screen.queryByTestId('reveal-glyph')).not.toBeInTheDocument()
  expect(screen.getByText('1 / 1 right')).toBeInTheDocument()
})

test('keyboard: space reveals, 2 marks a miss', async () => {
  renderAt('/draw')
  await userEvent.keyboard(' ')
  expect(screen.getByTestId('reveal-glyph')).toBeInTheDocument()
  await userEvent.keyboard('2')
  expect(screen.getByText('0 / 1 right')).toBeInTheDocument()
  expect(screen.queryByTestId('reveal-glyph')).not.toBeInTheDocument()
})

test('marking keys do nothing before reveal', async () => {
  renderAt('/draw')
  await userEvent.keyboard('1')
  expect(screen.getByText('0 / 0 right')).toBeInTheDocument()
})

test('has a drawing canvas that blocks touch scrolling', () => {
  renderAt('/draw')
  expect(screen.getByLabelText('drawing area')).toHaveClass('draw-canvas')
  expect(screen.getByRole('button', { name: /clear/ })).toBeInTheDocument()
})

test('shortcuts with cmd or ctrl belong to the browser', async () => {
  renderAt('/draw')
  await userEvent.keyboard(' ')
  await userEvent.keyboard('{Meta>}1{/Meta}')
  await userEvent.keyboard('{Control>}g{/Control}')
  expect(screen.getByText('0 / 0 right')).toBeInTheDocument()
})

test('clicking the letter set that is already on keeps the session', async () => {
  renderAt('/draw')
  await userEvent.keyboard(' ')
  await userEvent.keyboard('1')
  await userEvent.click(screen.getByRole('button', { name: 'all A–Z' }))
  expect(screen.getByText('1 / 1 right')).toBeInTheDocument()
})
