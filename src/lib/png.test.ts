import { expect, test } from 'vitest'
import { imageSize } from './png'

test('image size grows with the longest line, the line count and the scale', () => {
  const one = imageSize(['HI'], 1)
  expect(imageSize(['HI'], 2)).toEqual({ width: one.width * 2, height: one.height * 2 })
  expect(imageSize(['HELLO'], 1).width).toBeGreaterThan(one.width)
  expect(imageSize(['HI', 'YO'], 1).height).toBeGreaterThan(one.height)
})
