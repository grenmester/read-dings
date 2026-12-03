import { expect, test } from 'vitest'
import html from '../index.html?raw'
import sitemap from '../public/sitemap.xml?raw'
import { PAGES, pageMeta } from './content/pages'
import { pageHtml } from './lib/pageHtml'

const attr = (page: string, selector: string, name: string) =>
  new DOMParser().parseFromString(page, 'text/html').querySelector(selector)?.getAttribute(name)

test('every page has its own title and description, short enough to show in search results', () => {
  const metas = PAGES.map(pageMeta)
  expect(new Set(metas.map((m) => m.title)).size).toBe(PAGES.length)
  expect(new Set(metas.map((m) => m.description)).size).toBe(PAGES.length)
  for (const m of metas) {
    expect(m.title.length, m.title).toBeLessThanOrEqual(60)
    expect(m.description.length, m.description).toBeLessThanOrEqual(160)
  }
})

test.each(PAGES)('the HTML served for %s describes that page, before any script runs', (path) => {
  const page = pageHtml(html, path)
  const { title, description } = pageMeta(path)
  const url = `https://read-dings.vercel.app${path}`
  expect(new DOMParser().parseFromString(page, 'text/html').title).toBe(title)
  expect(attr(page, 'meta[name="description"]', 'content')).toBe(description)
  expect(attr(page, 'link[rel="canonical"]', 'href')).toBe(url)
  expect(attr(page, 'meta[property="og:title"]', 'content')).toBe(title)
  expect(attr(page, 'meta[property="og:description"]', 'content')).toBe(description)
  expect(attr(page, 'meta[property="og:url"]', 'content')).toBe(url)
})

test('a practice link counts as its lesson, and an unknown page as home', () => {
  expect(pageMeta('/learn/3/practice')).toEqual(pageMeta('/learn/3'))
  expect(pageMeta('/nope')).toEqual(pageMeta('/'))
})

test('the sitemap lists exactly the pages we want found', () => {
  const listed = [...sitemap.matchAll(/<loc>https:\/\/read-dings\.vercel\.app([^<]*)<\/loc>/g)].map((m) => m[1])
  expect([...listed].sort()).toEqual([...PAGES].sort())
})

test('index.html has a preview image and valid structured data', () => {
  expect(html).toContain('https://read-dings.vercel.app/og.png')
  const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]
  expect(JSON.parse(ld)['@type']).toBe('WebApplication')
})
