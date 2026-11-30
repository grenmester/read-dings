# Lesson feedback round 3: design

Date: 2026-11-30
Status: approved (the owner approved building without a separate plan review)
Builds on: the Phase 1 design and lesson feedback rounds 1–2

## Why

The owner wants lessons to keep earlier glyphs in play. Each lesson should only be as
long as it needs to be, and the end of a lesson should feel like a recap, not a
report card.

## Decisions

### Earlier glyphs in reading and practice

- **Glyphs in play** for a lesson = its targets plus every letter from earlier lessons
  (`priorByRecency`, newest first).
- **Reading:**
  - The number of phrases is ⌈√(glyphs in play)⌉, so 1 for lesson 1, rising to 6 for
    lesson 17.
  - The anchor-word line is no longer read; it stays on the meet screen.
  - Lessons with new glyphs: the first ⌈N/2⌉ phrases are easy and the rest hard.
    Review lessons: all hard.
  - Phrase *i* of *N* shows as glyphs the targets plus the newest
    round(i / (N−1) × P) earlier letters. The first phrase shows only targets; the last
    shows everything learned so far.
- **Scoring:** every glyph on screen counts toward the lesson tally. The hint works for
  any glyph.
- **Practice:** 25 words, each containing a target letter. The first 3 words show only
  targets as glyphs. After that, earlier letters join (newest first), reaching all of
  them by the last word. Practice stays forgiving.

### Drill results and lesson recap

- **End of drill:** a results screen, for example "14 of 16 right · 88%", with
  **continue ↵** (to read) and **drill again**.
- **Lesson complete:** a recap with no percentages:
  - The lesson's new glyphs, large, with letter and memory trick. Review lessons show a
    grid of what was reviewed instead.
  - "you can now read X of 26 glyphs", counting letters from completed lessons.
  - **worth another look:** glyphs missed during this lesson, as glyph and letter.
    Hidden if there were none.
  - Buttons: practice this lesson, next lesson ↵.

### Layout

The review lessons' meet grid is centered.
