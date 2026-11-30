# read-dings

A clean, minimal website for learning to **read "dings" at a glance**. Dings is the
classic symbol alphabet where every letter is a picture (✌ = A, 👌 = B, 👍 = C…). Learn
it, decode it on sight, and send secret messages to friends. It's inspired by
[typings.gg](https://typings.gg/) for the look, an old Flash game that slowly swapped
English letters for symbols, and the way people learn Japanese hiragana (small sets,
memory tricks, lots of varied reading).

All glyphs are custom SVGs (based on [Tabler Icons](https://tabler.io/icons)), so the
site looks the same on every device.

## Modes

| Mode | For | Purpose |
|---|---|---|
| **Learn** (guided lessons) | Beginners | Learn glyphs a few at a time. Each lesson swaps only its target letters into glyphs in real phrases, then drills them. |
| **Lesson practice** | Beginners | A typing test per lesson with endless random words, so you can't memorize the text. |
| **Flashcards** | Intermediate | See a glyph, type the letter. Fast recognition across the whole set. |
| **Draw** | Intermediate | See a letter, draw the glyph, press Reveal and judge yourself. Builds recall from memory. |
| **Type** | Intermediate and up | A typing test on dings text. Builds reading speed until it's at a glance. |
| **Convert** | Everyone | Turn a message into a dings image (PNG) to send to friends. |

Every mode is open from the start. Non-lesson modes point beginners to the lessons.

## Feature tracker

### Phase 1: prototype (guided lessons)

- [ ] Project setup: Vite + React + TS, Vitest, lint, Vercel config
- [ ] Glyph set: 21 Tabler icons + 5 custom (B, V, W, X, Z) for uppercase A–Z
- [ ] Course data: 17 lessons, target sets, memory tricks, anchor words, phrase banks
- [ ] Lesson step: meet (glyph, letter, name, trick; family contrast)
- [ ] Lesson step: drill (glyph → type letter, re-queue misses)
- [ ] Lesson step: read (phrases with target letters as glyphs, typed back in English)
- [ ] Lesson step: done (per-glyph accuracy, mark complete)
- [ ] Per-lesson practice: random word typing test weighted to target letters
- [ ] Landing page: glyph headline that reveals on hover, start/continue, lesson list with checkmarks
- [ ] Progress saved in localStorage
- [ ] Light/dark theme, keyboard-first controls, phone-width layout
- [ ] Third-party notices
- [ ] Deploy to Vercel

### Phase 2: practice modes

- [ ] Flashcards
- [ ] Draw + Reveal (canvas, self-graded)
- [ ] Free typing test (setting: reveal English while typing)
- [ ] Converter: copy image / download PNG
- [ ] Beginner note on non-lesson modes

### Phase 3: lowercase and depth

- [ ] Lowercase glyph set and lessons (zodiac signs, shapes)
- [ ] Digits and punctuation
- [ ] Spaced repetition across modes
- [ ] Shareable decode links for the converter
- [ ] Settings (letter sets, uppercase/lowercase, reveal options)

### Later

- [ ] Other symbol alphabets
- [ ] Advanced settings
- [ ] Automatic drawing checks (vision model)
- [ ] Custom domain (only if the project gets traction)

## Docs

- Design: [`docs/superpowers/specs/2026-11-30-read-dings-design.md`](docs/superpowers/specs/2026-11-30-read-dings-design.md)
- Contributor notes: [`CLAUDE.md`](CLAUDE.md)

## License

Code is [MIT](LICENSE). Third-party assets are credited in `THIRD_PARTY_NOTICES.md`.
