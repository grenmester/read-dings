/**
 * Lays a message out for the converter: uppercased, wrapped at spaces to `maxCols`, with long
 * words hard-wrapped. Blank lines between paragraphs are kept; leading and trailing ones aren't.
 */
export function layoutLines(text: string, maxCols = 24): string[] {
  const lines = text
    .toUpperCase()
    .split('\n')
    .flatMap((paragraph) => wrap(paragraph.trim().split(/\s+/).filter(Boolean), maxCols))
  while (lines[0] === '') lines.shift()
  while (lines[lines.length - 1] === '') lines.pop()
  // One blank line between paragraphs is plenty, and keeps the image a sane size.
  return lines.filter((line, i) => line !== '' || lines[i - 1] !== '')
}

function wrap(words: string[], maxCols: number): string[] {
  if (!words.length) return ['']
  const lines: string[] = []
  let line = ''
  // Lengths are counted in code points so emoji and other astral characters never get split.
  const len = (s: string) => [...s].length
  for (const whole of words) {
    let chars = [...whole]
    while (chars.length > maxCols) {
      if (line) lines.push(line)
      lines.push(chars.slice(0, maxCols).join(''))
      chars = chars.slice(maxCols)
      line = ''
    }
    const word = chars.join('')
    if (!word) continue
    if (!line) line = word
    else if (len(line) + 1 + len(word) <= maxCols) line += ' ' + word
    else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  return lines
}
