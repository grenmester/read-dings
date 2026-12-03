import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { SITE } from '../content/site'

/**
 * Sets the browser tab title ("<page> · <site>", or "<site> · <tagline>" for home) and points
 * the canonical link at this page, so search engines don't treat every page as the home page.
 */
export function usePageTitle(page: string | null) {
  const { pathname } = useLocation()
  useEffect(() => {
    document.title = page ? `${page} · ${SITE.name}` : `${SITE.name} · ${SITE.tagline}`
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', `${SITE.url}${pathname}`)
  }, [page, pathname])
}
