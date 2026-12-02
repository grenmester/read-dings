// Vercel Function: files a feedback form submission as an issue in a private repo.
// Needs FEEDBACK_GITHUB_TOKEN: a fine-grained token with Issues read/write on that repo only.

const REPO = 'grenmester/feedback'
const PROJECT = 'read-dings'
const TYPES = ['bug', 'feature', 'other'] as const
const MAX_MESSAGE = 3000
const TITLE_CHARS = 60

export type FeedbackType = (typeof TYPES)[number]

export interface Feedback {
  type: FeedbackType
  message: string
  /** Optional, for a reply; feedback can be anonymous. */
  email?: string
  context: Record<string, string | number>
}

type Validation = { ok: true; value: Feedback; spam: boolean } | { ok: false; error: string }

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export function validateFeedback(body: unknown): Validation {
  if (!body || typeof body !== 'object') return { ok: false, error: 'expected a JSON object' }
  const b = body as Record<string, unknown>
  if (!TYPES.includes(b.type as FeedbackType)) return { ok: false, error: 'unknown feedback type' }
  if (typeof b.message !== 'string' || !b.message.trim()) return { ok: false, error: 'the message is empty' }
  if (b.message.length > MAX_MESSAGE) return { ok: false, error: 'the message is too long' }
  const email = text(b.email, 200)
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'that email looks wrong' }
  // Only short strings and numbers from the context make it into the issue.
  const context: Record<string, string | number> = {}
  if (b.context && typeof b.context === 'object') {
    for (const [k, v] of Object.entries(b.context).slice(0, 10)) {
      if (typeof v === 'number' && Number.isFinite(v)) context[k.slice(0, 30)] = v
      else if (typeof v === 'string') context[k.slice(0, 30)] = v.slice(0, 300)
    }
  }
  return {
    ok: true,
    value: { type: b.type as FeedbackType, message: b.message.trim(), email: email || undefined, context },
    // The form has a hidden "website" field that only bots fill in.
    spam: text(b.website, 200) !== '',
  }
}

/** Wraps text in a fence longer than any backtick run inside it, so it renders as plain text. */
function fenced(s: string): string {
  const longest = Math.max(2, ...(s.match(/`+/g) ?? []).map((run) => run.length))
  const fence = '`'.repeat(longest + 1)
  return `${fence}text\n${s}\n${fence}`
}

export function buildIssue(f: Feedback): { title: string; body: string; labels: string[] } {
  const firstLine = f.message.split('\n')[0]
  const summary = firstLine.length > TITLE_CHARS ? `${firstLine.slice(0, TITLE_CHARS).trimEnd()}…` : firstLine
  const rows = Object.entries(f.context).map(([k, v]) => `| ${k} | ${String(v).replace(/[|\n]/g, ' ')} |`)
  const body = [
    fenced(f.message),
    '',
    f.email ? `reply to: ${f.email}` : 'anonymous (no email given)',
    '',
    '| context | |',
    '| --- | --- |',
    ...rows,
  ].join('\n')
  return { title: `[${PROJECT}] ${f.type}: ${summary}`, body, labels: [`project:${PROJECT}`, `type:${f.type}`] }
}

const json = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

export async function POST(request: Request): Promise<Response> {
  // Only this site's own pages may post.
  const origin = request.headers.get('origin')
  if (origin && new URL(origin).host !== new URL(request.url).host) return json(403, { error: 'forbidden' })

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return json(400, { error: 'expected JSON' })
  }
  const result = validateFeedback(body)
  if (!result.ok) return json(400, { error: result.error })
  if (result.spam) return json(201, { ok: true })

  const token = process.env.FEEDBACK_GITHUB_TOKEN
  if (!token) return json(503, { error: 'feedback is not set up yet' })

  const res = await fetch(`https://api.github.com/repos/${REPO}/issues`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      accept: 'application/vnd.github+json',
      'content-type': 'application/json',
      'x-github-api-version': '2022-11-28',
      'user-agent': 'read-dings-feedback',
    },
    body: JSON.stringify(buildIssue(result.value)),
  })
  if (!res.ok) return json(502, { error: 'could not save the feedback' })
  return json(201, { ok: true })
}
