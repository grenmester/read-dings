import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { applyTheme, loadTheme, saveTheme, type Theme } from '../lib/theme'

const NAV = [
  ['/', 'learn'],
  ['/flashcards', 'flashcards'],
  ['/draw', 'draw'],
  ['/type', 'type'],
  ['/convert', 'convert'],
] as const

const NOTICES_URL = 'https://github.com/grenmester/read-dings/blob/main/THIRD_PARTY_NOTICES.md'

export default function Layout() {
  const [theme, setTheme] = useState<Theme>(loadTheme)

  useEffect(() => applyTheme(theme), [theme])

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    saveTheme(next)
    setTheme(next)
  }

  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand">read-dings</Link>
        <nav className="site-nav">
          {NAV.map(([to, label]) => (
            <NavLink key={to} to={to} end>
              {label}
            </NavLink>
          ))}
        </nav>
        <button type="button" className="theme-toggle" aria-label="toggle theme" onClick={toggle}>
          ◐
        </button>
      </header>
      <main className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        MIT · glyphs from <a href={NOTICES_URL}>Tabler Icons</a>
      </footer>
    </>
  )
}
