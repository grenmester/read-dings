import { useEffect, useRef, useState } from 'react'
import { applyTheme, getTheme, loadTheme, saveTheme, THEMES, type Theme } from '../lib/theme'
import UiIcon from './UiIcon'

/** Header theme controls: the icon flips light and dark; the name opens every theme, with swatches. */
export default function ThemeMenu() {
  const [theme, setTheme] = useState<Theme>(loadTheme)
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => applyTheme(theme), [theme])

  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  const choose = (id: Theme) => {
    saveTheme(id)
    setTheme(id)
    setOpen(false)
  }

  return (
    <div
      className="theme-menu"
      ref={root}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        // Keep page shortcuts (Escape leaves a lesson) from also firing.
        e.stopPropagation()
        e.nativeEvent.stopImmediatePropagation()
        setOpen(false)
      }}
    >
      <button
        type="button"
        className="theme-toggle"
        aria-label="switch light and dark"
        onClick={() => choose(getTheme(theme).scheme === 'dark' ? 'light' : 'dark')}
      >
        <UiIcon name="contrast" />
      </button>
      <button
        type="button"
        className="theme-name"
        aria-label={`theme: ${theme}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {theme} {open ? '▴' : '▾'}
      </button>
      {open && (
        <div className="theme-list" role="menu" aria-label="themes">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="menuitemradio"
              aria-checked={t.id === theme}
              autoFocus={t.id === theme}
              onClick={() => choose(t.id)}
            >
              <span className="swatch" style={{ background: t.bg, borderColor: t.faint }} aria-hidden="true">
                <span style={{ background: t.fg }} />
                <span style={{ background: t.accent }} />
              </span>
              {t.id}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
