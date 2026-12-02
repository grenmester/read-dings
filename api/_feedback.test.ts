import { afterEach, expect, test, vi } from 'vitest'
import { buildIssue, POST, validateFeedback, type Feedback } from './feedback.ts'

const valid = {
  type: 'bug',
  message: 'The drill froze on lesson 8',
  email: '',
  website: '',
  context: { page: '/learn/8', screen: '390x844', theme: 'dark', lessonsDone: 7, browser: 'Mozilla/5.0 test' },
}

test('valid feedback passes, with the email optional', () => {
  const result = validateFeedback(valid)
  expect(result.ok).toBe(true)
  expect(result.ok && result.value.email).toBeUndefined()
  for (const type of ['bug', 'feature', 'other']) expect(validateFeedback({ ...valid, type }).ok).toBe(true)
})

test.each([
  ['an unknown type', { ...valid, type: 'rant' }],
  ['a retired type', { ...valid, type: 'idea' }],
  ['an empty message', { ...valid, message: '   ' }],
  ['a huge message', { ...valid, message: 'x'.repeat(3001) }],
  ['a bad email', { ...valid, email: 'not an email' }],
  ['no body', null],
])('rejects %s', (_, body) => {
  expect(validateFeedback(body).ok).toBe(false)
})

test('the issue is labelled by project and type, and carries the context', () => {
  const result = validateFeedback({ ...valid, email: 'me@example.com' })
  const issue = buildIssue((result as { value: Feedback }).value)
  expect(issue.title).toBe('[read-dings] bug: The drill froze on lesson 8')
  expect(issue.labels).toEqual(['project:read-dings', 'type:bug'])
  expect(issue.body).toContain('/learn/8')
  expect(issue.body).toContain('390x844')
  expect(issue.body).toContain('reply to: me@example.com')
})

test('messages are fenced so mentions and markdown in them do nothing', () => {
  const result = validateFeedback({ ...valid, message: 'hey @someone ``` <b>x</b>' })
  const { body } = buildIssue((result as { value: Feedback }).value)
  expect(body).toMatch(/````text\nhey @someone ``` <b>x<\/b>\n````/)
})

test('long messages get a short title', () => {
  const result = validateFeedback({ ...valid, message: 'word '.repeat(40) })
  expect(buildIssue((result as { value: Feedback }).value).title.length).toBeLessThanOrEqual(90)
})

const post = (body: unknown, headers: Record<string, string> = {}) =>
  POST(
    new Request('https://read-dings.vercel.app/api/feedback', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'https://read-dings.vercel.app', ...headers },
      body: JSON.stringify(body),
    }),
  )

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

test('a submission files an issue in the feedback repo', async () => {
  vi.stubEnv('FEEDBACK_GITHUB_TOKEN', 'secret')
  const fetch = vi.fn(async () => new Response('{}', { status: 201 }))
  vi.stubGlobal('fetch', fetch)
  const res = await post(valid)
  expect(res.status).toBe(201)
  const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit]
  expect(url).toBe('https://api.github.com/repos/grenmester/feedback/issues')
  expect((init.headers as Record<string, string>).authorization).toBe('Bearer secret')
  expect(JSON.parse(init.body as string).labels).toEqual(['project:read-dings', 'type:bug'])
})

test('bots that fill the hidden field get a quiet success and no issue', async () => {
  vi.stubEnv('FEEDBACK_GITHUB_TOKEN', 'secret')
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  expect((await post({ ...valid, website: 'http://spam' })).status).toBe(201)
  expect(fetch).not.toHaveBeenCalled()
})

test('posts from other sites are refused', async () => {
  vi.stubEnv('FEEDBACK_GITHUB_TOKEN', 'secret')
  expect((await post(valid, { origin: 'https://evil.example' })).status).toBe(403)
})

test('invalid feedback is a 400, a missing token a 503, and a GitHub failure a 502', async () => {
  expect((await post({ ...valid, message: '' })).status).toBe(400)
  expect((await post(valid)).status).toBe(503)
  vi.stubEnv('FEEDBACK_GITHUB_TOKEN', 'secret')
  vi.stubGlobal('fetch', vi.fn(async () => new Response('nope', { status: 500 })))
  expect((await post(valid)).status).toBe(502)
})
