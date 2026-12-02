import type { BeforeSendEvent } from '@vercel/analytics/react'

/**
 * Vercel Analytics hook: drop the query string (challenge codes) so every challenge link
 * counts as a view of the type page.
 */
export function withoutQuery<T extends Pick<BeforeSendEvent, 'url'>>(event: T): T {
  const url = new URL(event.url)
  url.search = ''
  return { ...event, url: url.toString() }
}
