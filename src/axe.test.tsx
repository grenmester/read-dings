import axe from 'axe-core'
import { expect, test } from 'vitest'
import { renderAt } from './test/render'

// jsdom can't measure colors or layout, so contrast is checked in theme.test.ts instead.
const OPTIONS: axe.RunOptions = { rules: { 'color-contrast': { enabled: false } }, resultTypes: ['violations'] }

test.each(['/', '/learn', '/learn/8', '/learn/8/practice', '/flashcards', '/draw', '/type', '/convert', '/feedback'])(
  '%s has no automatically detectable accessibility problems',
  async (path) => {
    const { container } = renderAt(path)
    const { violations } = await axe.run(container, OPTIONS)
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
  },
)

test('open menus and panels have no detectable problems either', async () => {
  const { screen } = await import('@testing-library/react')
  const { default: userEvent } = await import('@testing-library/user-event')
  const { container } = renderAt('/type')
  await userEvent.click(screen.getByRole('button', { name: /settings/ }))
  await userEvent.click(screen.getByRole('button', { name: 'custom' }))
  await userEvent.click(screen.getByRole('button', { name: /^theme:/ }))
  await userEvent.click(screen.getByRole('button', { name: 'menu' }))
  const { violations } = await axe.run(container, OPTIONS)
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
})
