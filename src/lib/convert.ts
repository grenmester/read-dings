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
  return lines
}

function wrap(words: string[], maxCols: number): string[] {
  if (!words.length) return ['']
  const lines: string[] = []
  let line = ''
  for (let word of words) {
    while (word.length > maxCols) {
      if (line) lines.push(line)
      lines.push(word.slice(0, maxCols))
      word = word.slice(maxCols)
      line = ''
    }
    if (!word) continue
    if (!line) line = word
    else if (line.length + 1 + word.length <= maxCols) line += ' ' + word
    else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  return lines
}
