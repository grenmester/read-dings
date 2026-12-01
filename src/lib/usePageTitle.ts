import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { SITE_URL } from './site'

/**
 * Sets the browser tab title ("<page> · read-dings", or the full title for home) and points
 * the canonical link at this page, so search engines don't treat every page as the home page.
 */
export function usePageTitle(page: string | null) {
  const { pathname } = useLocation()
  useEffect(() => {
    document.title = page ? `${page} · read-dings` : 'read-dings · learn to read dings'
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', `${SITE_URL}${pathname}`)
  }, [page, pathname])
}
