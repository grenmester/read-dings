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
        if (!open) return
        if (e.key === 'Escape') {
          // Keep page shortcuts (Escape leaves a lesson) from also firing.
          e.stopPropagation()
          e.nativeEvent.stopImmediatePropagation()
          setOpen(false)
          return
        }
        if (e.key === 'Tab') return setOpen(false)
        // Arrow keys, Home and End move between themes, as in any menu.
        const items = [...(root.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])]
        const at = items.indexOf(document.activeElement as HTMLElement)
        const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 }[e.key]
        if (next === undefined || !items.length) return
        e.preventDefault()
        items[(next + items.length) % items.length].focus()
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
        aria-controls={open ? 'theme-list' : undefined}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {theme} {open ? '▴' : '▾'}
      </button>
      {open && (
        <div className="theme-list" id="theme-list" role="menu" aria-label="themes">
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
