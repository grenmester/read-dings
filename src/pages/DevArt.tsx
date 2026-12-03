import GlyphText from '../components/GlyphText'
import { LETTERS } from '../content/glyphs/glyphs'
import { toSegments } from '../lib/segments'
import { SITE } from '../content/site'
import { COPY } from '../content/copy'

// Dev-only pages, screenshotted into public/ as the link preview image and app icons.
// Colors are the dark theme's, fixed so the images don't depend on the viewer's theme.
const BG = '#16181d'
const FG = '#d9d6cf'
const MUTED = '#6b6f78'
const ACCENT = '#e2b86b'
const FONT = "'JetBrains Mono', ui-monospace, monospace"
/** Pinned to the top-left corner, above the page, so screenshots have no margins or scrollbars. */
const PINNED = { position: 'fixed', top: 0, left: 0, zIndex: 100, overflow: 'hidden' } as const

/** 1200×630 link preview: the headline in glyphs, what the site is, and where. */
export function OgImage() {
  return (
    <div
      data-testid="og"
      style={{
        ...PINNED,
        width: 1200,
        height: 630,
        boxSizing: 'border-box',
        padding: '64px 72px',
        background: BG,
        color: FG,
        fontFamily: FONT,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 34 }}>
        <strong>{SITE.name}</strong>
        <span style={{ color: MUTED, fontSize: 28 }}>{SITE.host}</span>
      </div>
      <div>
        <div style={{ fontSize: 76, color: ACCENT, lineHeight: 1.1, whiteSpace: 'nowrap' }}>
          <GlyphText segments={toSegments('LEARN TO READ', new Set(LETTERS))} />
        </div>
        <div style={{ fontSize: 44, fontWeight: 700, marginTop: 20 }}>{COPY.landing.title}</div>
        <div style={{ fontSize: 28, color: MUTED, marginTop: 10 }}>the letter-to-picture symbol alphabet, one glyph at a time</div>
      </div>
      <div style={{ fontSize: 26, color: MUTED }}>lessons · flashcards · draw · typing test · secret messages</div>
    </div>
  )
}

/** Square app icon: the favicon's hand on the dark background. `size` comes from the URL. */
export function AppIcon() {
  const size = Number(new URLSearchParams(location.search).get('size')) || 512
  return (
    <div
      data-testid="icon"
      style={{ ...PINNED, width: size, height: size, background: BG, display: 'grid', placeItems: 'center' }}
    >
      <img src="/favicon.svg" alt="" style={{ width: size * 0.62, height: size * 0.62 }} />
    </div>
  )
}
