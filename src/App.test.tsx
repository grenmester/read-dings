import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from './App'
import { renderAt } from './test/render'

test('renders the home page with the site name', () => {
  render(<App />)
  expect(screen.getByRole('link', { name: 'read-dings' })).toBeInTheDocument()
})

test.each(['/foo', '/learn', '/learn/1/foo'])('unknown route %s redirects home', (path) => {
  renderAt(path)
  expect(screen.getByRole('link', { name: /start lesson 1/ })).toBeInTheDocument()
})
