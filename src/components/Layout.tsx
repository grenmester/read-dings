import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import ThemeMenu from './ThemeMenu'

const NAV = [
  ['/', 'learn'],
  ['/flashcards', 'flashcards'],
  ['/draw', 'draw'],
  ['/type', 'type'],
  ['/convert', 'convert'],
] as const

const REPO_URL = 'https://github.com/grenmester/read-dings'
const NOTICES_URL = `${REPO_URL}/blob/main/THIRD_PARTY_NOTICES.md`
const GITHUB_URL = 'https://github.com/grenmester'
const TWITTER_URL = 'https://x.com/grenmester'

export default function Layout() {
  const { pathname } = useLocation()
  // Phones show the nav behind a menu button.
  const [menuOpen, setMenuOpen] = useState(false)
  const close = () => setMenuOpen(false)
  // "learn" covers the home page and every lesson.
  const learnActive = pathname === '/' || pathname.startsWith('/learn/')
  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand">read-dings</Link>
        <button
          type="button"
          className="menu-toggle"
          aria-label="menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? '×' : '☰'}
        </button>
        <nav className={menuOpen ? 'site-nav open' : 'site-nav'} aria-label="site">
          {NAV.map(([to, label]) =>
            to === '/' ? (
              <Link
                key={to}
                to={to}
                className={learnActive ? 'active' : undefined}
                aria-current={learnActive ? 'page' : undefined}
                onClick={close}
              >
                {label}
              </Link>
            ) : (
              <NavLink key={to} to={to} end onClick={close}>
                {label}
              </NavLink>
            ),
          )}
        </nav>
        <ThemeMenu />
      </header>
      <main className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <p>
          made by Jacky Lee · <a href={GITHUB_URL}>github</a> · <a href={TWITTER_URL}>twitter</a>
        </p>
        <p>
          © 2026 · <a href={REPO_URL}>source</a> (MIT) · glyphs from{' '}
          <a href={NOTICES_URL}>Tabler Icons</a>
        </p>
      </footer>
    </>
  )
}
