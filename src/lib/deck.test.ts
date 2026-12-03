import { expect, test } from 'vitest'
import type { Letter } from '../content/glyphs/glyphs'
import { answerCard, createDeck, currentCard, markCard } from './deck'
import { seededRng } from './rng'

const ABC: Letter[] = ['A', 'B', 'C', 'D']

test('never shows the same card twice in a row', () => {
  let deck = createDeck(ABC, seededRng(1))
  let prev: Letter | null = null
  for (let i = 0; i < 200; i++) {
    const card = currentCard(deck)
    expect(card).not.toBe(prev)
    prev = card
    deck = markCard(deck, i % 3 > 0)
  }
})

test('a missed card comes back within 4 cards', () => {
  let deck = createDeck(ABC, seededRng(2))
  const missed = currentCard(deck)
  deck = markCard(deck, false)
  const next: Letter[] = []
  for (let i = 0; i < 4; i++) {
    next.push(currentCard(deck))
    deck = markCard(deck, true)
  }
  expect(next).toContain(missed)
})

test('marks are tracked in stats, with the best streak kept', () => {
  let deck = createDeck(ABC, seededRng(3))
  deck = markCard(deck, true)
  deck = markCard(deck, true)
  deck = markCard(deck, false)
  deck = markCard(deck, true)
  expect(deck.stats).toEqual({ answered: 4, right: 3, streak: 1, best: 2 })
})

test('typed answers are case-insensitive', () => {
  const deck = createDeck(ABC, seededRng(3))
  const result = answerCard(deck, currentCard(deck).toLowerCase())
  expect(result.correct).toBe(true)
  expect(result.deck.stats.right).toBe(1)
})

test('a wrong typed answer stays on the card until the right letter is typed', () => {
  let deck = createDeck(ABC, seededRng(5))
  const card = currentCard(deck)
  let result = answerCard(deck, '?')
  expect(result.correct).toBe(false)
  deck = result.deck
  expect(currentCard(deck)).toBe(card)
  expect(deck.missed).toBe(true)
  deck = answerCard(deck, '!').deck
  expect(currentCard(deck)).toBe(card)
  result = answerCard(deck, card)
  deck = result.deck
  expect(currentCard(deck)).not.toBe(card)
  expect(deck.missed).toBe(false)
  expect(deck.stats).toEqual({ answered: 1, right: 0, streak: 0, best: 0 })
})

test('a one-card deck keeps working', () => {
  let deck = createDeck(['A'], seededRng(4))
  deck = answerCard(deck, 'a').deck
  expect(currentCard(deck)).toBe('A')
  deck = answerCard(deck, 'b').deck
  deck = answerCard(deck, 'a').deck
  expect(currentCard(deck)).toBe('A')
  expect(deck.missed).toBe(false)
})
