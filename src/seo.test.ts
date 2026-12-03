import { expect, test } from 'vitest'
import html from '../index.html?raw'
import sitemap from '../public/sitemap.xml?raw'
import { COURSE } from './content/course'

test('index.html has the tags link previews and search engines need', () => {
  for (const tag of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card', 'description', 'canonical', 'manifest']) {
    expect(html, tag).toContain(tag)
  }
  expect(html).toContain('https://read-dings.vercel.app/og.png')
  const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]
  expect(JSON.parse(ld)['@type']).toBe('WebApplication')
})

test('the sitemap lists every mode and lesson', () => {
  for (const path of ['/learn', '/type', '/flashcards', '/draw', '/convert']) expect(sitemap).toContain(`vercel.app${path}<`)
  for (const lesson of COURSE) expect(sitemap).toContain(`/learn/${lesson.id}<`)
})
