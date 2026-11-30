// Copies the inner markup of the Tabler icons we use into src/glyphs/tabler.generated.ts.
// Run with `npm run glyphs` after upgrading @tabler/icons.
import { readFileSync, writeFileSync } from 'node:fs'

const ICONS = {
  A: 'hand-two-fingers',
  C: 'thumb-up',
  D: 'thumb-down',
  E: 'hand-finger-left',
  F: 'hand-finger-right',
  G: 'hand-finger',
  H: 'hand-finger-down',
  I: 'hand-stop',
  J: 'mood-smile',
  K: 'mood-empty',
  L: 'mood-sad',
  M: 'bomb',
  N: 'skull',
  O: 'flag',
  P: 'pennant',
  Q: 'plane',
  R: 'sun',
  S: 'droplet',
  T: 'snowflake',
  U: 'cross',
  Y: 'jewish-star',
}

const FRAME = /<path stroke="none" d="M0 0h24v24H0z" fill="none" ?\/>/

function inner(name) {
  const svg = readFileSync(`node_modules/@tabler/icons/icons/outline/${name}.svg`, 'utf8')
  const body = svg.slice(svg.indexOf('>', svg.indexOf('<svg')) + 1, svg.lastIndexOf('</svg>'))
  return body
    .replace(FRAME, '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('')
}

const lines = Object.entries(ICONS).map(
  ([letter, name]) => `  ${letter}: ${JSON.stringify(inner(name))}, // ${name}`,
)

writeFileSync(
  'src/glyphs/tabler.generated.ts',
  `// Generated from Tabler Icons (MIT). Do not edit; run npm run glyphs.\n` +
    `export const TABLER_SVG = {\n${lines.join('\n')}\n} as const\n`,
)
