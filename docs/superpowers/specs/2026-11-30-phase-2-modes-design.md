# Phase 2: practice modes — design

Date: 2026-11-30
Status: approved (the owner approved building Phase 2 while away; no plan review requested)
Builds on: `2026-11-30-read-dings-design.md` ("Other modes" and "Beginner note" sections)

## Scope

This phase adds four modes, all open from the start: flashcards, draw, type and
convert. It also adds the beginner note on those pages and their nav links.

Every mode works on uppercase glyphs A–Z. Typed or pasted lowercase is treated as
uppercase (owner decision). Digits and punctuation pass through as plain text.

## Shared pieces

- **Nav:** `read-dings · learn · flashcards · draw · type · convert`, plus the theme
  toggle. Routes are `/flashcards`, `/draw`, `/type` and `/convert`.
- **Letter set** (flashcards, draw, type): a two-way toggle, **learned** / **all**.
  - *learned* is the targets of completed lessons. When nothing is completed yet, it
    falls back to all letters with a short note.
  - The default is *learned* when at least one lesson is done, otherwise *all*.
  - The choice is remembered per mode in localStorage.
- **Beginner note:** a small dismissible line at the top of the flashcards, draw, type
  and convert pages: "New to dings? Start with the lessons →".
  - Hidden once any lesson is completed or the note has been dismissed.
  - Dismissal is remembered in `read-dings:beginner-note`.
- **Card deck** (`lib/deck.ts`), used by flashcards and draw:
  - An endless queue over the letter set: shuffled, never the same letter twice in a row.
  - A right answer sends the card to the back.
  - A miss re-inserts it 3 cards later.
  - Session stats count answered, right and current streak.

## Modes

### Flashcards (`/flashcards`)

- A glyph is shown large; you type its letter (case-insensitive, one key).
- **Right:** a brief accent flash, then the next card.
- **Wrong:** the glyph turns red and "it's B" shows for 900 ms, then the next card. The
  missed card comes back soon.
- A stats line shows right / answered and the current streak.
- Keyboard-first; tapping the card focuses the hidden input on phones.

### Draw (`/draw`)

- A letter is shown; you draw its glyph on a canvas with mouse, touch or stylus
  (pointer events, `touch-action: none`, scaled for devicePixelRatio, stroke in the
  theme's foreground color).
- Controls:
  - **clear**: wipes the canvas.
  - **reveal**: shows the real glyph next to your drawing.
  - **got it** / **missed it**: mark yourself and move to the next letter. A miss
    returns soon.
- Keys: Space reveals, then 1 / 2 mark (G / M also work), and Backspace clears.
- No automatic checking.

### Type (`/type`)

- A typings.gg-style test over random words drawn from words that contain at least one
  letter in the set.
- Every letter in the set shows as a glyph.
- Settings, remembered:
  - letter set (learned / all)
  - length: 10, 25 or 50 words
  - **reveal as you type**: when on, each glyph you have typed correctly turns back into
    its English letter
- Forgiving and scored like lesson practice: WPM, accuracy, Tab to restart.

### Convert (`/convert`)

- A textarea for your message, up to 280 characters.
- A live preview renders letters as glyphs, wrapping at word boundaries.
- **Download PNG** and **copy image** (Clipboard API). Where copying isn't supported,
  the copy button is hidden and download remains.
- The PNG is drawn on a canvas:
  - 2× scale, padding, the theme's background and foreground colors
  - glyphs drawn from the same SVG markup
  - other characters drawn as text in the site font
  - lines wrapped to at most 24 columns
- Pure layout (`lib/convert.ts`: `layoutLines(text, maxCols)`) is unit tested. The
  canvas drawing is checked in the browser.

## Non-goals

Lowercase glyphs, share links, spaced repetition across modes, other symbol sets.
