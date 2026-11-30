import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderAt } from '../test/render'

test('fresh visitor sees start lesson 1 and all 17 lessons', () => {
  renderAt('/')
  expect(screen.getByRole('link', { name: /start lesson 1/ })).toHaveAttribute('href', '/learn/1')
  expect(screen.getAllByRole('link', { name: /^lesson \d+/ })).toHaveLength(17)
})

test('returning visitor sees continue at the first incomplete lesson', () => {
  localStorage.setItem('read-dings:progress', JSON.stringify({ completed: [1, 2] }))
  renderAt('/')
  expect(screen.getByRole('link', { name: /continue lesson 3/ })).toHaveAttribute('href', '/learn/3')
  expect(screen.getByRole('link', { name: /^lesson 1:.*done/ })).toBeInTheDocument()
})

test('headline reveals English when activated', async () => {
  renderAt('/')
  const headline = screen.getByRole('button', { name: 'LEARN TO READ' })
  expect(headline).not.toHaveTextContent('LEARN TO READ')
  await userEvent.click(headline)
  expect(headline).toHaveTextContent('LEARN TO READ')
})

test('theme toggle switches the theme', async () => {
  renderAt('/')
  const before = document.documentElement.dataset.theme
  await userEvent.click(screen.getByRole('button', { name: 'toggle theme' }))
  expect(document.documentElement.dataset.theme).not.toBe(before)
})
