import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { AppRoutes } from '../App'

export function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

/** Types every phrase in the read step correctly; returns the phrases seen. */
export async function readAll(): Promise<string[]> {
  const { screen } = await import('@testing-library/react')
  const { default: userEvent } = await import('@testing-library/user-event')
  const seen: string[] = []
  for (let area = screen.queryByTestId('typing-area'); area; area = screen.queryByTestId('typing-area')) {
    const text = area.dataset.text!
    seen.push(text)
    await userEvent.keyboard(text.toLowerCase())
  }
  return seen
}
