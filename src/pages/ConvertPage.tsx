import { useState, type MouseEvent } from 'react'
import BeginnerNote from '../components/BeginnerNote'
import DingsText from '../components/DingsText'
import SettingsPanel, { SettingRow } from '../components/SettingsPanel'
import { LETTERS } from '../glyphs/glyphs'
import { layoutLines } from '../lib/convert'
import { toSegments } from '../lib/dings'
import { renderPng, type PngOptions } from '../lib/png'
import { readJson, writeJson } from '../lib/storage'

const MAX_CHARS = 280
const ALL = new Set(LETTERS)
const SETTINGS_KEY = 'read-dings:convert:settings'

const BACKGROUNDS = ['white', 'black', 'transparent', 'site theme'] as const
const INKS = ['auto', 'dark', 'light'] as const
const SIZES = { small: 1, medium: 2, large: 4 } as const
const WIDTHS = [8, 16, 24, 32] as const
const DARK = '#111111'
const LIGHT = '#ffffff'

interface Settings {
  background: (typeof BACKGROUNDS)[number]
  ink: (typeof INKS)[number]
  size: keyof typeof SIZES
  width: (typeof WIDTHS)[number]
}

const DEFAULTS: Settings = { background: 'white', ink: 'auto', size: 'medium', width: 24 }

function loadSettings(): Settings {
  const saved = (readJson(SETTINGS_KEY) ?? {}) as Partial<Record<keyof Settings, unknown>>
  const pick = <T,>(options: readonly T[], value: unknown, fallback: T) =>
    options.includes(value as T) ? (value as T) : fallback
  return {
    background: pick(BACKGROUNDS, saved.background, DEFAULTS.background),
    ink: pick(INKS, saved.ink, DEFAULTS.ink),
    size: pick(Object.keys(SIZES) as Settings['size'][], saved.size, DEFAULTS.size),
    width: pick(WIDTHS, saved.width, DEFAULTS.width),
  }
}

function siteColors() {
  const style = getComputedStyle(document.documentElement)
  return {
    bg: style.getPropertyValue('--bg').trim() || '#16181d',
    fg: style.getPropertyValue('--fg').trim() || '#d9d6cf',
  }
}

/** Colors for the image: "auto" ink contrasts with the background (dark on transparent). */
function colorsFor({ background, ink }: Settings): { bg: string; fg: string } {
  const site = siteColors()
  const bg = { white: LIGHT, black: DARK, transparent: 'transparent', 'site theme': site.bg }[background]
  if (ink === 'dark') return { bg, fg: DARK }
  if (ink === 'light') return { bg, fg: LIGHT }
  return { bg, fg: { white: DARK, black: LIGHT, transparent: DARK, 'site theme': site.fg }[background] }
}

const canCopyImages = () =>
  typeof window !== 'undefined' && typeof window.ClipboardItem === 'function' && !!navigator.clipboard?.write

const noBlur = (e: MouseEvent<HTMLButtonElement>) => e.detail > 0 && e.currentTarget.blur()

export default function ConvertPage() {
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const [settings, setSettings] = useState(loadSettings)
  const lines = layoutLines(message, settings.width)
  const empty = lines.length === 0
  const colors = colorsFor(settings)
  const options = (): PngOptions => ({ ...colorsFor(settings), scale: SIZES[settings.size] })

  const change = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch }
    writeJson(SETTINGS_KEY, next)
    setSettings(next)
    setStatus('')
  }

  const download = async () => {
    try {
      const blob = await renderPng(lines, options())
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'dings.png'
      a.click()
      // Some browsers cancel the download if the URL is revoked in the same tick.
      setTimeout(() => URL.revokeObjectURL(url), 1000)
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

  const choices = <T extends string | number>(label: string, values: readonly T[], current: T, onPick: (v: T) => void) => (
    <SettingRow label={label}>
      <div className="letter-set" role="group" aria-label={label}>
        {values.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={current === v}
            onClick={(e) => {
              noBlur(e)
              onPick(v)
            }}
          >
            {v}
          </button>
        ))}
      </div>
    </SettingRow>
  )

  return (
    <div className="mode">
      <BeginnerNote />
      <h1 className="mode-title">convert</h1>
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
      <SettingsPanel summary={`${settings.background} · ${settings.size}`}>
        {choices('background', BACKGROUNDS, settings.background, (background) => change({ background }))}
        {choices('ink', INKS, settings.ink, (ink) => change({ ink }))}
        {choices('size', Object.keys(SIZES) as Settings['size'][], settings.size, (size) => change({ size }))}
        {choices('line width', WIDTHS, settings.width, (width) => change({ width }))}
      </SettingsPanel>
      <div
        className={settings.background === 'transparent' ? 'convert-preview transparent' : 'convert-preview'}
        data-testid="convert-preview"
        style={{ background: colors.bg, color: colors.fg }}
      >
        {lines.map((line, i) => (
          <div key={i} className="convert-line">
            <DingsText segments={toSegments(line, ALL)} />
          </div>
        ))}
      </div>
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
