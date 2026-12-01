import { useState, type ReactNode } from 'react'

/** A "settings" toggle that shows a mode's options only when asked for. */
export default function SettingsPanel({ summary, children }: { summary?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="settings-panel">
      <button
        type="button"
        className="settings-toggle"
        aria-expanded={open}
        onClick={(e) => {
          if (e.detail > 0) e.currentTarget.blur()
          setOpen(!open)
        }}
      >
        ⚙ settings{summary ? ` · ${summary}` : ''} {open ? '▴' : '▾'}
      </button>
      {open && <div className="settings">{children}</div>}
    </div>
  )
}

/** One labelled row inside a settings panel. */
export function SettingRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="setting-row">
      <span className="setting-label">{label}</span>
      {children}
    </div>
  )
}
