/**
 * Who and what this site is. Everything that names the site, its address or its author reads
 * from here, so a site for another alphabet changes this one file (plus index.html's meta tags,
 * public/ images, and the project name in api/feedback.ts, which can't import from src/).
 */
export const SITE = {
  name: 'read-dings',
  /** Shown after the name in the home page's tab title. */
  tagline: 'learn to read dings',
  url: 'https://read-dings.vercel.app',
  host: 'read-dings.vercel.app',
  repo: 'https://github.com/grenmester/read-dings',
  author: {
    name: 'Jacky Lee',
    handle: 'grenmester',
    github: 'https://github.com/grenmester',
    x: 'https://x.com/grenmester',
    linkedin: 'https://www.linkedin.com/in/grenmester',
  },
  /** Prefix for every localStorage key, so sites sharing a domain don't collide. */
  storagePrefix: 'read-dings',
} as const

/** A localStorage key for this site, e.g. storageKey('progress') → "read-dings:progress". */
export function storageKey(name: string): string {
  return `${SITE.storagePrefix}:${name}`
}
