import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { LETTERS } from '../glyphs/glyphs'
import { challengeUrl, encodeChallenge, testWords, type Challenge } from '../lib/challenge'
import { renderAt } from '../test/render'

vi.mock('../lib/shareCard', async (original) => ({
  ...(await original<typeof import('../lib/shareCard')>()),
  renderShareCard: vi.fn(async () => new Blob(['png'], { type: 'image/png' })),
}))
const { renderShareCard } = await import('../lib/shareCard')

const words = () => screen.getByTestId('typing-area').dataset.text!.split(' ')
const openSettings = () => userEvent.click(screen.getByRole('button', { name: /settings/ }))

test('defaults to a 30 second test, and the settings button just says settings', async () => {
  renderAt('/type')
  expect(words()).toHaveLength(60)
  expect(screen.getByRole('button', { name: /settings/ })).toHaveTextContent(/^⚙ settings ▾$/)
  expect(screen.getByRole('button', { name: '30' })).toHaveAttribute('aria-pressed', 'true')
})

test('words mode picks a word count', async () => {
  renderAt('/type')
  await userEvent.click(screen.getByRole('button', { name: 'words' }))
  expect(words()).toHaveLength(25)
  await userEvent.click(screen.getByRole('button', { name: '10' }))
  expect(words()).toHaveLength(10)
  await userEvent.click(screen.getByRole('button', { name: '50' }))
  expect(words()).toHaveLength(50)
})

test('the length is remembered', async () => {
  const { unmount } = renderAt('/type')
  await userEvent.click(screen.getByRole('button', { name: 'words' }))
  await userEvent.click(screen.getByRole('button', { name: '10' }))
  unmount()
  renderAt('/type')
  expect(words()).toHaveLength(10)
})

test('every letter in the set shows as a glyph', () => {
  renderAt('/type')
  const area = screen.getByTestId('typing-area')
  const letters = area.dataset.text!.replace(/ /g, '').length
  expect(area.querySelectorAll('[data-letter]')).toHaveLength(letters)
})

test('reveal as you type turns typed glyphs back into letters', async () => {
  renderAt('/type')
  await openSettings()
  await userEvent.click(screen.getByRole('button', { name: /reveal as you type/ }))
  const area = screen.getByTestId('typing-area')
  const first = area.dataset.text![0]
  await userEvent.keyboard(first.toLowerCase())
  const cell = area.querySelector('.cell')!
  expect(cell.querySelector('svg')).toBeNull()
  expect(cell).toHaveTextContent(first)
})

test('shows results when done and restarts with tab', async () => {
  renderAt('/type')
  await userEvent.click(screen.getByRole('button', { name: 'words' }))
  await userEvent.click(screen.getByRole('button', { name: '10' }))
  const text = screen.getByTestId('typing-area').dataset.text!
  screen.getByLabelText('type the text').focus()
  await userEvent.keyboard(text.toLowerCase())
  expect(screen.getByText('wpm')).toBeInTheDocument()
  await userEvent.keyboard('{Tab}')
  expect(screen.getByTestId('typing-area')).toBeInTheDocument()
})

test('settings are tucked away until opened', async () => {
  renderAt('/type')
  expect(screen.queryByRole('button', { name: '10' })).not.toBeInTheDocument()
  const toggle = screen.getByRole('button', { name: /settings/ })
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await openSettings()
  expect(toggle).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByRole('group', { name: 'letters' })).toBeInTheDocument()
})

test('the timer shows once typing starts and can be hidden', async () => {
  renderAt('/type')
  // The line is there from the start (empty) so the text doesn't jump on the first key.
  expect(screen.getByTestId('live-stats')).toHaveTextContent(/^$/)
  await openSettings()
  await userEvent.click(screen.getByRole('button', { name: 'words' }))
  screen.getByLabelText('type the text').focus()
  await userEvent.keyboard(words()[0][0].toLowerCase())
  expect(screen.getByTestId('live-stats')).toHaveTextContent(/^0s$/)
  await userEvent.click(screen.getByRole('button', { name: 'timer' }))
  expect(screen.queryByTestId('live-stats')).not.toBeInTheDocument()
})

test('live wpm is off by default and can be turned on', async () => {
  renderAt('/type')
  await openSettings()
  await userEvent.click(screen.getByRole('button', { name: 'live wpm' }))
  screen.getByLabelText('type the text').focus()
  await userEvent.keyboard(words()[0][0].toLowerCase())
  expect(screen.getByTestId('live-stats')).toHaveTextContent(/wpm/)
})

test('opening settings keeps the typing area focused', async () => {
  renderAt('/type')
  await openSettings()
  expect(screen.getByLabelText('type the text')).toHaveFocus()
})

test('on touch screens, settings do not pull focus back to the hidden input', async () => {
  const original = window.matchMedia
  window.matchMedia = ((q: string) => ({ matches: q.includes('coarse'), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
  try {
    renderAt('/type')
    screen.getByLabelText('type the text').blur()
    await openSettings()
    await userEvent.click(screen.getByRole('button', { name: 'live wpm' }))
    expect(screen.getByLabelText('type the text')).not.toHaveFocus()
  } finally {
    window.matchMedia = original
  }
})

const challenge: Challenge = { mode: 'words', amount: 10, letters: [...LETTERS], seed: 99, wpm: 42, accuracy: 97 }

test('a challenge link replays the same words and shows the score to beat', () => {
  renderAt(`/type?c=${encodeChallenge(challenge)}`)
  expect(words()).toEqual(testWords(challenge))
  expect(screen.getByText(/beat 42 wpm/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'leave challenge' })).toHaveAttribute('href', '/type')
})

test('a broken challenge link falls back to a normal test', () => {
  renderAt('/type?c=garbage')
  expect(screen.queryByText(/beat \d+ wpm/)).not.toBeInTheDocument()
  expect(words()).toHaveLength(60)
})

test('tab in a challenge retries the same words', async () => {
  renderAt(`/type?c=${encodeChallenge(challenge)}`)
  screen.getByLabelText('type the text').focus()
  await userEvent.keyboard('x{Tab}')
  expect(words()).toEqual(testWords(challenge))
})

test('finishing a challenge compares the two scores', async () => {
  renderAt(`/type?c=${encodeChallenge(challenge)}`)
  screen.getByLabelText('type the text').focus()
  await userEvent.keyboard(testWords(challenge).join(' ').toLowerCase())
  expect(screen.getByText(/them: 42 wpm/)).toBeInTheDocument()
})

test('results can copy a challenge link with the same words and the new score', async () => {
  const writeText = vi.fn(async () => {})
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  renderAt(`/type?c=${encodeChallenge(challenge)}`)
  screen.getByLabelText('type the text').focus()
  await userEvent.keyboard(testWords(challenge).join(' ').toLowerCase())
  await userEvent.click(screen.getByRole('button', { name: 'copy link' }))
  const text = (writeText.mock.calls[0] as unknown as [string])[0]
  expect(text).toMatch(/^I read dings at \d+ wpm with 100% accuracy \(10 words · all A–Z\)\. Can you beat it\? /)
  const url = text.split(' ').pop()!
  expect(url.startsWith(challengeUrl({ ...challenge, wpm: 0 }).split('?')[0])).toBe(true)
  expect(await screen.findByText('link copied')).toBeInTheDocument()
})

test('results can save a result card of the test', async () => {
  URL.createObjectURL = vi.fn(() => 'blob:x')
  URL.revokeObjectURL = vi.fn()
  renderAt(`/type?c=${encodeChallenge(challenge)}`)
  screen.getByLabelText('type the text').focus()
  const text = testWords(challenge).join(' ')
  await userEvent.keyboard(text.toLowerCase())
  await userEvent.click(screen.getByRole('button', { name: 'save image' }))
  expect(renderShareCard).toHaveBeenCalledWith(
    expect.objectContaining({ text, accuracy: 100, config: expect.objectContaining({ seed: 99, amount: 10 }) }),
  )
})

test('the result card is ready before share is tapped, and the link goes in its own field', async () => {
  const share = vi.fn(async () => {})
  Object.defineProperty(navigator, 'share', { value: share, configurable: true })
  Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true })
  vi.mocked(renderShareCard).mockClear()
  try {
    renderAt(`/type?c=${encodeChallenge(challenge)}`)
    screen.getByLabelText('type the text').focus()
    await userEvent.keyboard(testWords(challenge).join(' ').toLowerCase())
    // Drawn as soon as the results show, so share() can open the sheet straight away.
    expect(renderShareCard).toHaveBeenCalledTimes(1)
    await userEvent.click(screen.getByRole('button', { name: 'share' }))
    const data = (share.mock.calls[0] as unknown as [ShareData])[0]
    expect(data.files).toHaveLength(1)
    expect(data.url).toMatch(/^https:\/\/read-dings\.vercel\.app\/type\?c=/)
    expect(data.text).not.toContain('https://')
  } finally {
    delete (navigator as { share?: unknown }).share
    delete (navigator as { canShare?: unknown }).canShare
  }
})

test('test length sits above the text; letters and display live under settings', async () => {
  renderAt('/type')
  const quick = screen.getByRole('group', { name: 'test' })
  expect(quick.closest('.settings')).toBeNull()
  await userEvent.click(screen.getByRole('button', { name: 'words' }))
  await userEvent.click(screen.getByRole('button', { name: '10' }))
  expect(words()).toHaveLength(10)
  expect(screen.queryByRole('group', { name: 'letters' })).not.toBeInTheDocument()
  await openSettings()
  expect(screen.getByRole('group', { name: 'letters' })).toBeInTheDocument()
})

test('a challenge hides the length picker, since the test is fixed', () => {
  renderAt(`/type?c=${encodeChallenge(challenge)}`)
  expect(screen.queryByRole('group', { name: 'test' })).not.toBeInTheDocument()
})

test('the type tab shows the test eight lines at a time', () => {
  renderAt('/type')
  expect((document.querySelector('.typing-window') as HTMLElement).style.getPropertyValue('--lines')).toBe('8')
})
