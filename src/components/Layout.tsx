import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { usePageMeta } from '../lib/usePageMeta'
import SocialLinks from './SocialLinks'
import ThemeMenu from './ThemeMenu'
import UiIcon from './UiIcon'
import { SITE } from '../content/site'

const NAV = [
  ['/learn', 'learn'],
  ['/flashcards', 'flashcards'],
  ['/draw', 'draw'],
  ['/type', 'type'],
  ['/convert', 'convert'],
] as const

const NOTICES_URL = `${SITE.repo}/blob/main/THIRD_PARTY_NOTICES.md`

export default function Layout() {
  usePageMeta()
  const { pathname } = useLocation()
  // Phones show the nav behind a menu button.
  const [menuOpen, setMenuOpen] = useState(false)
  const close = () => setMenuOpen(false)
  const header = useRef<HTMLElement>(null)

  // Close the phone menu on Escape or a tap anywhere outside the header.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      // Keep page shortcuts (Escape leaves a lesson) from also firing.
      e.stopImmediatePropagation()
      setMenuOpen(false)
    }
    const onPointer = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey, true)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey, true)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [menuOpen])

  // Any navigation (links, back and forward) closes it too.
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setMenuOpen(false)
  }
  // "learn" covers the lesson list and every lesson.
  const learnActive = pathname === '/learn' || pathname.startsWith('/learn/')
  return (
    <>
      <a className="skip-link" href="#main">
        skip to content
      </a>
      <header className="site-header" ref={header}>
        <Link to="/" className="brand" onClick={close}>
          {SITE.name}
        </Link>
        <button
          type="button"
          className="menu-toggle"
          aria-label="menu"
          aria-controls="site-nav"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <UiIcon name={menuOpen ? 'close' : 'menu'} />
        </button>
        <nav id="site-nav" className={menuOpen ? 'site-nav open' : 'site-nav'} aria-label="site">
          {NAV.map(([to, label]) =>
            to === '/learn' ? (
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
      <main className="site-main" id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <p>
          made by {SITE.author.name} ({SITE.author.handle}) · <SocialLinks />
        </p>
        <p>
          <Link to={`/feedback?from=${encodeURIComponent(pathname)}`}>send feedback</Link> · <a href={SITE.author.kofi}>buy me a coffee</a> · © 2026 · <a href={SITE.repo}>source</a> (MIT) · glyphs from{' '}
          <a href={NOTICES_URL}>Tabler Icons</a>
        </p>
      </footer>
    </>
  )
}
