import { expect, test } from 'vitest'
import { renderAt } from '../test/render'

test('moving to a page updates its title, description and address', () => {
  document.head.innerHTML =
    '<link rel="canonical" href="https://read-dings.vercel.app/" /><meta name="description" content="old" />'
  renderAt('/learn/3/practice')
  expect(document.title).toMatch(/lesson 3: I · read-dings$/)
  expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute('href', 'https://read-dings.vercel.app/learn/3')
  expect(document.querySelector('meta[name="description"]')).not.toHaveAttribute('content', 'old')
})
