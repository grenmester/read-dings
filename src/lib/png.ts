import { GLYPHS, isLetter, type Letter } from '../content/glyphs/glyphs'

export interface PngOptions {
  /** A CSS color, or 'transparent' for no background. */
  bg: string
  fg: string
  /** Pixel density: 1, 2 or 4. */
  scale: number
}

const CELL = 44
const LINE = 60
const PAD = 36
const GLYPH = 34

export function glyphImage(letter: Letter, color: string, scale: number): Promise<HTMLImageElement> {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${GLYPH * scale}" height="${GLYPH * scale}" ` +
    `fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
    GLYPHS[letter].svg.replace(/currentColor/g, color) +
    '</svg>'
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  })
}

/** The image's size in pixels for these lines at this scale. */
export function imageSize(lines: string[], scale: number): { width: number; height: number } {
  const cols = Math.max(1, ...lines.map((l) => [...l].length))
  return {
    width: (cols * CELL + PAD * 2) * scale,
    height: (Math.max(1, lines.length) * LINE + PAD * 2 - (LINE - CELL)) * scale,
  }
}

/** Draws laid-out lines as an image: letters as glyphs, everything else as text. */
export async function renderPng(lines: string[], { bg, fg, scale }: PngOptions): Promise<Blob> {
  const canvas = document.createElement('canvas')
  const size = imageSize(lines, scale)
  canvas.width = size.width
  canvas.height = size.height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')
  ctx.scale(scale, scale)
  if (bg !== 'transparent') {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }

  const letters = [...new Set(lines.join('').split('').filter(isLetter))]
  const images = new Map(await Promise.all(letters.map(async (l) => [l, await glyphImage(l, fg, scale)] as const)))

  ctx.fillStyle = fg
  ctx.font = `${Math.round(CELL * 0.7)}px "JetBrains Mono", ui-monospace, monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  lines.forEach((line, row) => {
    ;[...line].forEach((ch, col) => {
      const x = PAD + col * CELL
      const y = PAD + row * LINE
      const img = isLetter(ch) ? images.get(ch) : undefined
      if (img) ctx.drawImage(img, x + (CELL - GLYPH) / 2, y + (CELL - GLYPH) / 2, GLYPH, GLYPH)
      else if (ch !== ' ') ctx.fillText(ch, x + CELL / 2, y + CELL / 2)
    })
  })

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('could not encode PNG'))), 'image/png'),
  )
}
