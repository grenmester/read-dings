import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from './App'

test('renders the home page with the site name', () => {
  render(<App />)
  expect(screen.getByRole('link', { name: 'read-dings' })).toBeInTheDocument()
})
