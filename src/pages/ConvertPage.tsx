import { useState, type CSSProperties } from 'react'
import BeginnerNote from '../components/BeginnerNote'
import GlyphText from '../components/GlyphText'
import { OptionGroup } from '../components/OptionGroup'
import SettingsPanel, { SettingRow } from '../components/SettingsPanel'
import { LETTERS } from '../content/glyphs/glyphs'
import { layoutLines } from '../lib/convert'
import { canCopyImages, downloadBlob, themeColors } from '../lib/browser'
import { toSegments } from '../lib/segments'
import { imageSize, renderPng, type PngOptions } from '../lib/png'
import { oneOf, useStored } from '../lib/useStored'
import { usePageTitle } from '../lib/usePageTitle'
import { storageKey } from '../content/site'
import { COPY } from '../content/copy'

const MAX_CHARS = 280
const ALL = new Set(LETTERS)
const SETTINGS_KEY = storageKey('convert:settings')

const BACKGROUNDS = ['site theme', 'transparent'] as const
const INKS = ['auto', 'dark', 'light'] as const
const SIZES = { small: 1, medium: 2, large: 4 } as const
/** Preview text size per image size, so the setting visibly does something before you download. */
const PREVIEW_SCALE = { small: 0.75, medium: 1, large: 1.4 } as const
const WIDTHS = [8, 16, 24, 32] as const
const DARK = '#111111'
const LIGHT = '#ffffff'

interface Settings {
  background: (typeof BACKGROUNDS)[number]
  ink: (typeof INKS)[number]
  size: keyof typeof SIZES
  width: (typeof WIDTHS)[number]
}

const DEFAULTS: Settings = { background: 'site theme', ink: 'auto', size: 'medium', width: 24 }

const SIZE_NAMES = Object.keys(SIZES) as Settings['size'][]

/** Saved settings, with anything missing or out of date replaced by its default. */
function parseSettings(saved: unknown): Settings {
  const s = (saved ?? {}) as Partial<Record<keyof Settings, unknown>>
  return {
    background: oneOf(BACKGROUNDS, DEFAULTS.background)(s.background),
    ink: oneOf(INKS, DEFAULTS.ink)(s.ink),
    size: oneOf(SIZE_NAMES, DEFAULTS.size)(s.size),
    width: oneOf(WIDTHS, DEFAULTS.width)(s.width),
  }
}

/**
 * Colors for the image. Pick a theme (e.g. paper or ink) for a white or black background.
 * "auto" ink is the theme's text color, or dark on a transparent background.
 */
function colorsFor({ background, ink }: Settings, site: { bg: string; fg: string } = themeColors()): { bg: string; fg: string } {
  const bg = background === 'transparent' ? 'transparent' : site.bg
  if (ink === 'dark') return { bg, fg: DARK }
  if (ink === 'light') return { bg, fg: LIGHT }
  return { bg, fg: background === 'transparent' ? DARK : site.fg }
}


export default function ConvertPage() {
  usePageTitle(COPY.pageTitles.convert)
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const [settings, setSettings] = useStored(SETTINGS_KEY, parseSettings)
  const lines = layoutLines(message, settings.width)
  const empty = lines.length === 0
  // The preview uses the theme's CSS variables so it follows a theme change right away.
  const preview = colorsFor(settings, { bg: 'var(--bg)', fg: 'var(--fg)' })
  const options = (): PngOptions => ({ ...colorsFor(settings), scale: SIZES[settings.size] })

  const change = (patch: Partial<Settings>) => {
    setSettings({ ...settings, ...patch })
    setStatus('')
  }

  const download = async () => {
    try {
      const blob = await renderPng(lines, options())
      downloadBlob(blob, COPY.imageFile)
      setStatus('downloaded')
    } catch {
      setStatus("couldn't make the image; try a shorter message")
    }
  }

  const copy = async () => {
    try {
      // Pass a promise so Safari keeps the click's permission while the image renders.
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': renderPng(lines, options()) })])
      setStatus('copied!')
    } catch {
      setStatus("couldn't copy; try download instead")
    }
  }

  const choice = <K extends keyof Settings>(key: K, label: string, options: readonly Settings[K][]) => (
    <SettingRow label={label}>
      <OptionGroup label={label} options={options} value={settings[key]} onPick={(v) => change({ [key]: v } as Partial<Settings>)} />
    </SettingRow>
  )

  return (
    <div className="mode">
      <BeginnerNote />
      <h1 className="mode-title">convert</h1>
      <p className="tagline">{COPY.intros.convert}</p>
      <textarea
        className="convert-input"
        aria-label="your message"
        placeholder="type a secret message…"
        maxLength={MAX_CHARS}
        value={message}
        onChange={(e) => {
          setMessage(e.target.value)
          setStatus('')
        }}
        rows={3}
      />
      <SettingsPanel>
        {choice('background', 'background', BACKGROUNDS)}
        {choice('ink', 'ink', INKS)}
        {choice('size', 'size', SIZE_NAMES)}
        {choice('width', 'line width', WIDTHS)}
      </SettingsPanel>
      <div
        className={settings.background === 'transparent' ? 'convert-preview transparent' : 'convert-preview'}
        data-testid="convert-preview"
        role="img"
        aria-label={`preview: ${lines.join(' ')}`}
        style={{ background: preview.bg, color: preview.fg, '--preview-scale': PREVIEW_SCALE[settings.size] } as CSSProperties}
      >
        {lines.map((line, i) => (
          <div key={i} className="convert-line">
            <GlyphText segments={toSegments(line, ALL)} />
          </div>
        ))}
      </div>
      {!empty && (
        <p className="image-size">
          image: {imageSize(lines, SIZES[settings.size]).width} × {imageSize(lines, SIZES[settings.size]).height} px
        </p>
      )}
      <div className="done-actions">
        {canCopyImages() && (
          <button type="button" className="secondary-button" disabled={empty} onClick={copy}>
            copy image
          </button>
        )}
        <button type="button" className="primary-button" disabled={empty} onClick={download}>
          download PNG
        </button>
      </div>
      <p className="counter" aria-live="polite">
        {status || `${message.length} / ${MAX_CHARS}`}
      </p>
    </div>
  )
}
