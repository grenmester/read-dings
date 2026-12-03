import { pageMeta } from '../content/pages'
import { SITE } from '../content/site'

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** index.html with its title, description and address swapped for the given page's. */
export function pageHtml(html: string, pathname: string): string {
  const { path, title, description } = pageMeta(pathname)
  const swap = (page: string, find: RegExp, value: string) => {
    if (!find.test(page)) throw new Error(`index.html has no match for ${find}`)
    return page.replace(find, (_, before: string, after: string) => before + escape(value) + after)
  }
  const url = `${SITE.url}${path}`
  let out = swap(html, /(<title>)[^<]*(<\/title>)/, title)
  out = swap(out, /(<meta name="description" content=")[^"]*(")/, description)
  out = swap(out, /(<link rel="canonical" href=")[^"]*(")/, url)
  out = swap(out, /(<meta property="og:title" content=")[^"]*(")/, title)
  out = swap(out, /(<meta property="og:description" content=")[^"]*(")/, description)
  return swap(out, /(<meta property="og:url" content=")[^"]*(")/, url)
}
