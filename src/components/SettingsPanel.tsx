import { useState, type ReactNode } from 'react'

/** A "settings" toggle that shows a mode's options only when asked for. */
interface Props {
  summary?: string
  /** Runs after the panel opens or closes, e.g. to put focus back on a typing area. */
  onToggle?: () => void
  children: ReactNode
}

export default function SettingsPanel({ summary, onToggle, children }: Props) {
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
          onToggle?.()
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
