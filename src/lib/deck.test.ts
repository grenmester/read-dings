import { expect, test } from 'vitest'
import type { Letter } from '../glyphs/glyphs'
import { answerCard, createDeck, currentCard } from './deck'
import { seededRng } from './rng'

const ABC: Letter[] = ['A', 'B', 'C', 'D']

test('never shows the same card twice in a row', () => {
  let deck = createDeck(ABC, seededRng(1))
  let prev: Letter | null = null
  for (let i = 0; i < 200; i++) {
    const card = currentCard(deck)
    expect(card).not.toBe(prev)
    prev = card
    deck = answerCard(deck, i % 3 ? card : '?').deck
  }
})

test('a missed card comes back within 4 cards', () => {
  let deck = createDeck(ABC, seededRng(2))
  const missed = currentCard(deck)
  deck = answerCard(deck, '?').deck
  const next: Letter[] = []
  for (let i = 0; i < 4; i++) {
    next.push(currentCard(deck))
    deck = answerCard(deck, currentCard(deck)).deck
  }
  expect(next).toContain(missed)
})

test('answers are case-insensitive and tracked in stats', () => {
  let deck = createDeck(ABC, seededRng(3))
  let result = answerCard(deck, currentCard(deck).toLowerCase())
  expect(result.correct).toBe(true)
  deck = result.deck
  result = answerCard(deck, '?')
  expect(result.correct).toBe(false)
  deck = result.deck
  deck = answerCard(deck, currentCard(deck)).deck
  expect(deck.stats).toEqual({ answered: 3, right: 2, streak: 1 })
})

test('a one-card deck keeps working', () => {
  let deck = createDeck(['A'], seededRng(4))
  deck = answerCard(deck, 'a').deck
  expect(currentCard(deck)).toBe('A')
})
