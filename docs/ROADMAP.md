# Roadmap

What's been built so far, round by round, and what's next. Each round's design notes are
linked at the bottom.

### Phase 1: prototype (guided lessons)

- [x] Project setup: Vite + React + TS, Vitest, lint, Vercel config
- [x] Glyph set: Tabler icons plus custom glyphs in the same style for uppercase A–Z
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
- [x] Deploy to Vercel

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

### Polish after launch

- [x] Type tab: time and word count above the text, up to eight lines shown at a time, text kept in place after the test
- [x] Sharing: copy link and copy image
- [x] Settings labels set apart from their options; one-line intros on each mode
- [x] Redrawn A, B, I, V and Y glyphs

### Phase 3: lowercase and depth

- [ ] Lowercase glyph set and lessons (zodiac signs, shapes)
- [ ] Digits and punctuation
- [ ] Spaced repetition across modes
- [ ] Shareable decode links for the converter
- [ ] Leaderboard for type challenges
- [ ] Settings (uppercase/lowercase)

### Later

- [ ] Other symbol alphabets
- [ ] Advanced settings
- [ ] Automatic drawing checks (vision model)
- [ ] Custom domain (only if the project gets traction)

## Design notes

- Design: [`docs/superpowers/specs/2026-11-30-read-dings-design.md`](superpowers/specs/2026-11-30-read-dings-design.md)
- Feedback round 1: [`docs/superpowers/specs/2026-11-30-lesson-feedback-design.md`](superpowers/specs/2026-11-30-lesson-feedback-design.md)
- Feedback round 2: [`docs/superpowers/specs/2026-11-30-lesson-feedback-2-design.md`](superpowers/specs/2026-11-30-lesson-feedback-2-design.md)
- Feedback round 3: [`docs/superpowers/specs/2026-11-30-lesson-feedback-3-design.md`](superpowers/specs/2026-11-30-lesson-feedback-3-design.md)
- Phase 2 modes: [`docs/superpowers/specs/2026-11-30-phase-2-modes-design.md`](superpowers/specs/2026-11-30-phase-2-modes-design.md)
- Feedback round 4: [`docs/superpowers/specs/2026-12-01-feedback-round-4-design.md`](superpowers/specs/2026-12-01-feedback-round-4-design.md)
- Feedback round 5: [`docs/superpowers/specs/2026-12-01-feedback-round-5-design.md`](superpowers/specs/2026-12-01-feedback-round-5-design.md)
- Phase 1 plan: [`docs/superpowers/plans/2026-11-30-read-dings-phase-1.md`](superpowers/plans/2026-11-30-read-dings-phase-1.md)
- Contributor notes: [`CLAUDE.md`](../CLAUDE.md)
