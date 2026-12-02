import { expect, test } from 'vitest'
import { withoutQuery } from './analytics'

test('page views drop the query, so challenge links count as the type page', () => {
  expect(withoutQuery({ type: 'pageview', url: 'https://read-dings.vercel.app/type?c=t30.1.2.42.97' }).url).toBe(
    'https://read-dings.vercel.app/type',
  )
  expect(withoutQuery({ type: 'pageview', url: 'https://read-dings.vercel.app/learn/3' }).url).toBe(
    'https://read-dings.vercel.app/learn/3',
  )
})
