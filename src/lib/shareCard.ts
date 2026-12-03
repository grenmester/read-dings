import { isLetter, LETTERS, type Letter } from '../content/glyphs/glyphs'
import type { TestConfig } from './challenge'
import { glyphImage } from './png'
import { SITE } from '../content/site'

/** The opening words of the test, up to `max` characters (cut mid-word only if the first word is longer). */
export function cardSample(text: string, max = 22): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max + 1).lastIndexOf(' ')
  return cut > 0 ? text.slice(0, cut) : text.slice(0, max)
}

/** e.g. "30s · all A–Z" or "25 words · 12 letters". */
export function testLabel({ mode, amount, letters }: TestConfig): string {
  const length = mode === 'time' ? `${amount}s` : `${amount} words`
  const count = letters.length === 1 ? '1 letter' : `${letters.length} letters`
  return `${length} · ${letters.length === LETTERS.length ? 'all A–Z' : count}`
}

export interface CardInput {
  config: TestConfig
  text: string
  wpm: number
  /** Whole percent. */
  accuracy: number
  /** Glyphs learned in lessons, shown when above zero. */
  learned: number
  colors: { bg: string; fg: string; muted: string; accent: string }
}

const W = 1200
const H = 630
const FONT = '"JetBrains Mono", ui-monospace, monospace'

/**
 * A 1200×630 result card (the usual link-preview size): score, test label, the test's
 * opening words as they looked (glyphs for letters in the set), and the site address.
 */
export async function renderShareCard({ config, text, wpm, accuracy, learned, colors }: CardInput): Promise<Blob> {
  // Canvas text needs the web font loaded, or it falls back to the system font.
  await document.fonts?.ready
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')
  ctx.fillStyle = colors.bg
  ctx.fillRect(0, 0, W, H)
  ctx.textBaseline = 'alphabetic'

  const textAt = (s: string, x: number, y: number, size: number, color: string, weight = 400, align: CanvasTextAlign = 'left') => {
    ctx.font = `${weight} ${size}px ${FONT}`
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.fillText(s, x, y)
    return ctx.measureText(s).width
  }

  textAt(SITE.name, 72, 100, 36, colors.fg, 700)
  textAt(testLabel(config), W - 72, 100, 28, colors.muted, 400, 'right')

  const wpmWidth = textAt(String(wpm), 72, 300, 168, colors.accent, 700)
  textAt('wpm', 72 + wpmWidth + 20, 300, 40, colors.muted)
  const accX = Math.max(560, 72 + wpmWidth + 140)
  const accWidth = textAt(`${accuracy}%`, accX, 300, 96, colors.fg, 700)
  textAt('accuracy', accX + accWidth + 16, 300, 32, colors.muted)

  // The opening of the test as it looked: letters in the set are glyphs.
  const sample = cardSample(text)
  const set = new Set<Letter>(config.letters)
  const cell = Math.min(48, (W - 144) / Math.max(sample.length, 1))
  const glyphs = new Map(
    await Promise.all(
      [...new Set([...sample].filter((c): c is Letter => isLetter(c) && set.has(c)))].map(
        async (l) => [l, await glyphImage(l, colors.fg, 2)] as const,
      ),
    ),
  )
  ;[...sample].forEach((ch, i) => {
    const x = 72 + i * cell
    const img = isLetter(ch) ? glyphs.get(ch) : undefined
    if (img) ctx.drawImage(img, x + cell * 0.1, 400, cell * 0.8, cell * 0.8)
    else if (ch !== ' ') textAt(ch, x + cell / 2, 400 + cell * 0.7, cell * 0.7, colors.fg, 400, 'center')
  })

  if (learned > 0) textAt(`knows ${learned} of ${LETTERS.length} glyphs`, 72, 560, 28, colors.muted)
  textAt(`can you beat it? ${SITE.host}`, W - 72, 560, 28, colors.accent, 400, 'right')

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('could not encode PNG'))), 'image/png'),
  )
}
