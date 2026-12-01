# Feedback round 4: design

Date: 2026-12-01
Status: approved (drill algorithm, phrase counts and lesson tabs were proposed and approved
before building; the rest was requested directly)

## Lessons

- **Section scoping.** Each lesson lists the earlier glyphs it mixes in (`mix` in
  `src/course/course.ts`). The vowels lessons use earlier vowels. Lesson 8 uses A, lesson 9
  uses A–E, lesson 10 uses A–I, lesson 12 uses O, lesson 13 uses M–O, lesson 14 uses M–Q plus U,
  and lesson 15 uses M–U plus Y. Review lessons mix in nothing.
- **Drill length.** 3 prompts per new glyph plus 1 per mixed-in glyph; reviews get 2 per
  glyph, up to 39. The counter reads "N left" and goes up by one on a miss.
- **Drill order.**
  - The opening is every new glyph once, in an order fixed per lesson. Everything after it is
    random.
  - A glyph never shows twice in a row. That also applies to re-queued misses.
  - The chance of an earlier glyph ramps from 0 to 50% over the drill.
  - Weights within the new or earlier group:
    - shown 2 prompts ago: ×0.25
    - shown 3 prompts ago: ×0.6
    - not shown yet: ×1.5
    - look-alikes: ×2
    - earlier glyphs keep the "recent first, older later" window.
  - Ruling: with a single new glyph, no-repeats already forces alternation, so the new glyph
    takes every allowed spot (I E I A I).
- **Reading.** Phrase counts are per lesson (`reads`): 2, 3, 3, 3, 4, 4, 6, 5, 6, 6, 8, 5,
  5, 6, 7, 8, 10. The first half are easy and the rest hard; review lessons are all hard.
- **Tabs.**
  - The tabs are meet · drill · read · practice, all clickable. "done" is gone.
  - Reading ends with a results screen: the share of glyphs right on the first try, the recap
    (new glyphs, "you can now read X of 26", "worth another look") and two buttons.
  - Below 90% the results say "worth a practice round before moving on", and Enter goes to
    practice. Otherwise Enter goes to the next lesson.
  - `/learn/:id/practice` opens the practice tab.
- **Progress controls.** The meet step has "mark lesson complete" / "mark not complete" and
  "reset all progress", which asks for confirmation inline.
- The "hands" section is renamed "hands and faces".

## Modes

- **Letter sets.** Flashcards, draw and type have learned · all A–Z · custom. Custom shows a
  26-glyph picker, remembered per mode; with nothing picked it uses every letter.
- **Flashcards.** A miss shows the answer and waits for the right letter. Tapping anywhere on
  the card or hint focuses the input. A best streak is kept for the session.
- **Draw.** y = got it, n = missed it (1 and 2 still work). Best streak for the session.
- **Type.**
  - Options sit behind a "settings" toggle: letters, words (10/25/50), reveal as you type,
    timer (on by default) and live wpm (off by default).
- **Convert.**
  - Settings for background (white, black, transparent, site theme), ink (auto, dark, light),
    size (1×/2×/4×) and line width (8/16/24/32).
  - The default is dark ink on white. The preview shows the chosen colors, with a mid-grey
    checkerboard for transparent.
- Mode titles are larger, so they don't read as controls.

## Site

- Ten color themes (dark, light, ink, paper, forest, ocean, dusk, terminal, rose, sand) in a
  header menu, defined once in `src/lib/theme.ts`.
- The footer reads: made by Jacky Lee · GitHub · Twitter. Below that: © 2026, the source link
  (MIT) and the Tabler credit.

## Bugs fixed along the way

- The draw pen color now follows theme changes, and right-click no longer draws.
- Backspacing to empty no longer restarts the typing clock.
- The practice warm-up was 4 words instead of 3.
- The "learn" nav link is now highlighted inside lessons.
