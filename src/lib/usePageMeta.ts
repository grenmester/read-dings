import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { pageMeta } from '../content/pages'
import { SITE } from '../content/site'

/** Keeps the tab title, description and canonical address right as people move between pages. */
export function usePageMeta() {
  const { pathname } = useLocation()
  useEffect(() => {
    const { path, title, description } = pageMeta(pathname)
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', `${SITE.url}${path}`)
  }, [pathname])
}
