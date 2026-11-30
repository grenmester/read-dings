import { useState } from 'react'
import BeginnerNote from '../components/BeginnerNote'
import DingsText from '../components/DingsText'
import { LETTERS } from '../glyphs/glyphs'
import { layoutLines } from '../lib/convert'
import { toSegments } from '../lib/dings'
import { renderPng, type PngColors } from '../lib/png'

const MAX_CHARS = 280
const ALL = new Set(LETTERS)

function themeColors(): PngColors {
  const style = getComputedStyle(document.documentElement)
  return {
    bg: style.getPropertyValue('--bg').trim() || '#16181d',
    fg: style.getPropertyValue('--fg').trim() || '#d9d6cf',
  }
}

const canCopyImages = () =>
  typeof window !== 'undefined' && typeof window.ClipboardItem === 'function' && !!navigator.clipboard?.write

export default function ConvertPage() {
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const lines = layoutLines(message)
  const empty = lines.length === 0

  const download = async () => {
    try {
      const blob = await renderPng(lines, themeColors())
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
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': renderPng(lines, themeColors()) })])
      setStatus('copied!')
    } catch {
      setStatus("couldn't copy; try download instead")
    }
  }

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
      <div className="convert-preview" data-testid="convert-preview">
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
