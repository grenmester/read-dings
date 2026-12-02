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
| **Learn** (guided lessons) | Beginners | Learn glyphs a few at a time: meet them, drill them, then read real phrases where earlier glyphs gradually join in. |
| **Lesson practice** | Beginners | A typing test per lesson with endless random words, so you can't memorize the text. |
| **Flashcards** | Intermediate | See a glyph, type the letter. Misses come back soon; use your learned glyphs or all A–Z. |
| **Draw** | Intermediate | See a letter, draw the glyph, press Reveal and judge yourself. Builds recall from memory. |
| **Type** | Intermediate and up | A typing test on dings text (10/25/50 words, optional reveal-as-you-type). Builds reading speed until it's at a glance. |
| **Convert** | Everyone | Turn a message into a dings image: download a PNG or copy it straight into a chat. |

Every mode is open from the start. Non-lesson modes point beginners to the lessons.

## Feature tracker

### Phase 1: prototype (guided lessons)

- [x] Project setup: Vite + React + TS, Vitest, lint, Vercel config
- [x] Glyph set: 21 Tabler icons + 5 custom (B, V, W, X, Z) for uppercase A–Z
- [x] Course data: 17 lessons, target sets, memory tricks, anchor words, phrase banks
- [x] Lesson step: meet (glyph, letter, name, trick; family contrast)
- [x] Lesson step: drill (glyph → type letter, re-queue misses)
- [x] Lesson step: read (phrases with target letters as glyphs, typed back in English)
- [x] Lesson step: done (per-glyph accuracy, mark complete)
- [x] Per-lesson practice: random word typing test weighted to target letters
- [x] Landing page: glyph headline that reveals on hover, start/continue, lesson list with checkmarks
- [x] Progress saved in localStorage
- [x] Light/dark theme, keyboard-first controls, phone-width layout
- [x] Third-party notices
- [ ] Deploy to Vercel

### Phase 1 feedback round 1

- [x] Skip the drill when it would only show one glyph (lesson 1)
- [x] Lessons block wrong keys while reading; hint letter after two misses
- [x] Practice uses only words containing the lesson's letters
- [x] Easy phrases (context helps) then hard phrases (must know the glyph)

### Phase 1 feedback round 2

- [x] Drills go from easy to hard: fixed warm-up, new glyphs first, older glyphs later
- [x] Clickable lesson steps (jump back to drill, re-run a step)
- [x] Toggleable lesson sidebar on lesson and practice pages
- [x] Hint letter disappears once the glyph is typed correctly

### Phase 1 feedback round 3

- [x] Reading and practice bring in earlier glyphs, easy to hard
- [x] Reading length grows with the glyphs in play (1 phrase for lesson 1, 6 for lesson 17)
- [x] Drill ends with a score; the done step is a recap
- [x] A drill miss stays on the glyph until the right letter is typed
- [x] Review lessons' meet grid is centered

### Phase 2: practice modes

- [x] Flashcards
- [x] Draw + Reveal (canvas, self-graded)
- [x] Free typing test (setting: reveal English while typing)
- [x] Converter: copy image / download PNG
- [x] Beginner note on non-lesson modes

### Feedback round 4

- [x] Lessons keep to their section's glyphs; drills sized per lesson, open with every new glyph, never repeat back to back
- [x] Phrase counts per lesson (2 to 10)
- [x] Lesson tabs: meet · drill · read · practice; reading ends with a score, a recap and a practice nudge below 90%
- [x] Mark lessons complete or not, and reset progress
- [x] Custom letter sets for flashcards, draw and type
- [x] Flashcards wait for the right letter; best streaks in flashcards and draw; draw keys y / n
- [x] Type settings panel with timer and live wpm
- [x] Converter image settings: background, ink, size, line width
- [x] Ten color themes; author footer

### Feedback round 5

- [x] Reset progress on the home page; "learned" hidden until a lesson is done
- [x] Hover underlines on clickable text; wider letter picker on desktop
- [x] Draw reveal waits for a drawing
- [x] Theme icon flips light/dark, theme name opens the list
- [x] Phone menu for the nav; steady home headline
- [x] Convert background: site theme or transparent
- [x] Timed type tests, challenge links and shareable result cards

### Launch basics

- [x] SEO: link preview image, per-page titles and canonical links, sitemap, robots.txt, app icons and manifest
- [x] Vercel Web Analytics (cookie-free page views)
- [x] Accessibility: WCAG AA contrast in every theme, skip link, headings, glyph descriptions, keyboard menus, axe checks in tests
- [x] Landing page; lessons move to /learn
- [x] Feedback form (anonymous by default) filed as private GitHub issues

### Phase 3: lowercase and depth

- [ ] Lowercase glyph set and lessons (zodiac signs, shapes)
- [ ] Digits and punctuation
- [ ] Spaced repetition across modes
- [ ] Shareable decode links for the converter
- [ ] Leaderboard for type challenges
- [ ] Scrolling three-line view for long type tests
- [ ] Settings (uppercase/lowercase)

### Later

- [ ] Other symbol alphabets
- [ ] Advanced settings
- [ ] Automatic drawing checks (vision model)
- [ ] Custom domain (only if the project gets traction)

## Run locally

Uses [pnpm](https://pnpm.io/).

```sh
pnpm install
pnpm dev        # http://localhost:5173
pnpm test       # unit and component tests
pnpm build      # type check + production build
```

Course content (lesson order, memory tricks, anchor words, phrases) lives in
`src/course/`; `pnpm test` checks that edits still follow the content rules.

## Docs

- Design: [`docs/superpowers/specs/2026-11-30-read-dings-design.md`](docs/superpowers/specs/2026-11-30-read-dings-design.md)
- Feedback round 1: [`docs/superpowers/specs/2026-11-30-lesson-feedback-design.md`](docs/superpowers/specs/2026-11-30-lesson-feedback-design.md)
- Feedback round 2: [`docs/superpowers/specs/2026-11-30-lesson-feedback-2-design.md`](docs/superpowers/specs/2026-11-30-lesson-feedback-2-design.md)
- Feedback round 3: [`docs/superpowers/specs/2026-11-30-lesson-feedback-3-design.md`](docs/superpowers/specs/2026-11-30-lesson-feedback-3-design.md)
- Phase 2 modes: [`docs/superpowers/specs/2026-11-30-phase-2-modes-design.md`](docs/superpowers/specs/2026-11-30-phase-2-modes-design.md)
- Feedback round 4: [`docs/superpowers/specs/2026-12-01-feedback-round-4-design.md`](docs/superpowers/specs/2026-12-01-feedback-round-4-design.md)
- Feedback round 5: [`docs/superpowers/specs/2026-12-01-feedback-round-5-design.md`](docs/superpowers/specs/2026-12-01-feedback-round-5-design.md)
- Phase 1 plan: [`docs/superpowers/plans/2026-11-30-read-dings-phase-1.md`](docs/superpowers/plans/2026-11-30-read-dings-phase-1.md)
- Contributor notes: [`CLAUDE.md`](CLAUDE.md)

## License

Code is [MIT](LICENSE). Third-party assets are credited in `THIRD_PARTY_NOTICES.md`.
