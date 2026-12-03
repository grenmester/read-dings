import { LETTERS, type Letter } from '../content/glyphs/glyphs'
import { seededRng } from './rng'
import { SITE } from '../content/site'
import { pickWords } from './words'

export type TestMode = 'words' | 'time'

export const WORD_COUNTS = [10, 25, 50] as const
export const SECONDS = [15, 30, 60] as const
/** Timed tests get enough words for very fast typists. */
const WORDS_PER_SECOND = 2

/** Everything needed to rebuild a typing test word for word. */
export interface TestConfig {
  mode: TestMode
  /** Words in a words test, seconds in a timed test. */
  amount: number
  letters: Letter[]
  seed: number
}

/** A shared result: the test plus the score to beat. */
export interface Challenge extends TestConfig {
  wpm: number
  /** Whole percent, 0-100. */
  accuracy: number
}

export function testWords(config: TestConfig): string[] {
  const count = config.mode === 'words' ? config.amount : config.amount * WORDS_PER_SECOND
  return pickWords(new Set(config.letters), count, seededRng(config.seed))
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 2 ** 32)
}

/** Letters as a 26-bit mask in base 36. */
function encodeLetters(letters: readonly Letter[]): string {
  return LETTERS.reduce((mask, l, i) => (letters.includes(l) ? mask + 2 ** i : mask), 0).toString(36)
}

function decodeLetters(code: string): Letter[] | null {
  const mask = parseInt(code, 36)
  if (!/^[0-9a-z]+$/.test(code) || !mask || mask >= 2 ** LETTERS.length) return null
  return LETTERS.filter((_, i) => Math.floor(mask / 2 ** i) % 2 === 1)
}

/** Scores above this are capped, so every link decodes. */
const MAX_WPM = 400

/** e.g. "t30.4h2.21i3v9.42.97": mode and amount, letters, seed, wpm, accuracy. */
export function encodeChallenge(c: Challenge): string {
  const wpm = Math.min(Math.max(0, Math.round(c.wpm)), MAX_WPM)
  return [`${c.mode === 'time' ? 't' : 'w'}${c.amount}`, encodeLetters(c.letters), c.seed.toString(36), wpm, c.accuracy].join('.')
}

const wholeNumber = (s: string, max: number) => (/^\d+$/.test(s) && Number(s) <= max ? Number(s) : null)

/** Parses a challenge code from a link; anything malformed is null. */
export function decodeChallenge(code: string): Challenge | null {
  const parts = code.split('.')
  if (parts.length !== 5) return null
  const [head, letterCode, seedCode, wpmText, accText] = parts
  const mode: TestMode | null = head[0] === 't' ? 'time' : head[0] === 'w' ? 'words' : null
  const amount = wholeNumber(head.slice(1), 1000)
  const allowed: readonly number[] = mode === 'time' ? SECONDS : WORD_COUNTS
  const letters = decodeLetters(letterCode)
  const seed = /^[0-9a-z]+$/.test(seedCode) ? parseInt(seedCode, 36) : NaN
  const wpm = wholeNumber(wpmText, MAX_WPM)
  const accuracy = wholeNumber(accText, 100)
  if (!mode || amount === null || !allowed.includes(amount) || !letters) return null
  if (!(seed >= 0 && seed < 2 ** 32) || wpm === null || accuracy === null) return null
  return { mode, amount, letters, seed, wpm, accuracy }
}

export function challengeUrl(c: Challenge): string {
  return `${SITE.url}/type?c=${encodeChallenge(c)}`
}
