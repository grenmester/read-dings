import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { renderAt } from '../test/render'

afterEach(() => vi.unstubAllGlobals())

test('every page links to feedback, remembering where it came from', () => {
  renderAt('/learn/8')
  expect(screen.getByRole('link', { name: 'send feedback' })).toHaveAttribute('href', '/feedback?from=%2Flearn%2F8')
})

test('feedback can be sent anonymously, with the page it came from', async () => {
  localStorage.setItem('read-dings:progress', JSON.stringify({ completed: [1, 2] }))
  const fetch = vi.fn(async () => new Response('{"ok":true}', { status: 201 }))
  vi.stubGlobal('fetch', fetch)
  renderAt('/feedback?from=%2Flearn%2F8')
  expect(screen.getByRole('button', { name: 'send' })).toBeDisabled()
  await userEvent.click(screen.getByRole('radio', { name: 'bug' }))
  await userEvent.type(screen.getByLabelText('message'), 'The drill froze')
  await userEvent.click(screen.getByRole('button', { name: 'send' }))
  const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit]
  expect(url).toBe('/api/feedback')
  const body = JSON.parse(init.body as string)
  expect(body).toMatchObject({ type: 'bug', message: 'The drill froze', email: '', website: '' })
  expect(body.context).toMatchObject({ page: '/learn/8', lessonsDone: 2 })
  expect(await screen.findByText(/thanks/)).toBeInTheDocument()
})

test('email is optional, and the types are bug, feature and other', () => {
  renderAt('/feedback')
  expect(screen.getByLabelText(/email \(optional\)/)).not.toBeRequired()
  expect(screen.getAllByRole('radio').map((r) => r.getAttribute('value'))).toEqual(['bug', 'feature', 'other'])
  expect(screen.queryByText(/leave the email/)).not.toBeInTheDocument()
})

test('a failed send says so and keeps the message', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('{"error":"nope"}', { status: 502 })))
  renderAt('/feedback')
  await userEvent.type(screen.getByLabelText('message'), 'hello')
  await userEvent.click(screen.getByRole('button', { name: 'send' }))
  expect(await screen.findByText(/couldn't send/)).toBeInTheDocument()
  expect(screen.getByLabelText('message')).toHaveValue('hello')
})
