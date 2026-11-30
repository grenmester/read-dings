# Lesson Feedback Round 3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Keep earlier glyphs in play across reading and practice, size reading to each lesson, move the score to the end of the drill, and turn "done" into a recap.

**Spec:** `docs/superpowers/specs/2026-11-30-lesson-feedback-3-design.md`

**Tech:** unchanged; pnpm.

## Global Constraints

Phase 1 constraints (naming rule, Conventional Commits with trailer, `pnpm lint && pnpm test && pnpm build` before commits).

## Review Focus

1. **Lesson 1:** exactly one phrase, targets only, no crash with no earlier letters.
2. **Lesson 17:** 6 hard phrases; nothing outside A–Z.
3. **Practice:** the first 3 words show only targets; the final word shows every earlier letter as a glyph.
4. **Done recap:** with no misses, "worth another look" is hidden; the progress count includes the lesson just finished.
5. **Drill again** from the results screen starts a fresh drill.

---

### Task 1: Glyph ramps (lib + course)

- `course.ts`: `glyphsInPlay(lesson): Letter[]` (targets then `priorByRecency`); `readCount(lesson): number` = `Math.ceil(Math.sqrt(glyphsInPlay(lesson).length))`.
- `lib/dings.ts`: `rampGlyphs(targets: Letter[], prior: Letter[], f: number): Set<Letter>` (targets plus `prior.slice(0, Math.round(f * prior.length))`); `rampSegments(words: string[], targets: Letter[], prior: Letter[], warm = 3): Segment[]` (words joined by spaces; word *w* uses `f = max(0, (w − warm) / (W − 1 − warm))` when `W − 1 > warm`, else 1 for the last word).
- Tests: `readCount` is 1 for lesson 1, 2 for lesson 2, 6 for lesson 17; `rampGlyphs(…, 0)` = targets; `rampGlyphs(…, 1)` = all; `rampSegments`: first 3 words have glyphs only for targets, the last word glyphs every prior letter it contains.
- Commit `feat(lessons): add glyph ramps for earlier letters`.

### Task 2: Reading uses ramps and lesson-sized runs

- `ReadStep`: items = N phrases (first ⌈N/2⌉ easy, rest hard; review all hard). Item *i* uses `rampGlyphs(targets, prior, N > 1 ? i / (N − 1) : 0)` as its glyph set, passed to `TypingArea` `targets`, and is tallied with `tallyMisses` against that set.
- Tests (LessonPage): lesson 1 reads 1 phrase, then done; lesson 4 reads 2 phrases, the first with only O glyphs (no A/E/I glyph cells) and the second with earlier glyphs; review lesson 7 reads 3 hard phrases.
- Update existing tests that loop 5 times.
- Commit `feat(lessons): size reading to each lesson and bring in earlier glyphs`.

### Task 3: Practice ramps

- `TypingArea` gets an optional `segments?: Segment[]` (used instead of `toSegments(text, targets)`).
- `PracticePage`: words from `pickWords`; `segments = rampSegments(words, targets, prior)`.
- Test: in lesson 4 practice, the first word's glyph cells only use O… (assert via data attributes: `DingsText` puts `data-letter` on glyph cells), and the last word shows earlier glyphs when it contains them (use a seeded word list via `vi.spyOn(Math, 'random')`).
- Commit `feat(practice): bring earlier glyphs into lesson practice`.

### Task 4: Drill results and lesson recap

- `DrillStep`: when the drill ends, show `"{right} of {total} right · {pct}%"`, **continue ↵** (Enter, calls `onDone`), and **drill again** (calls `onAgain`, which `LessonPage` wires to `goTo('drill')`).
- `DoneStep`: recap with the new glyphs (GlyphCard-like) or a review grid; `you can now read {n} of 26 glyphs` (union of targets of completed lessons, computed after `markComplete`); "worth another look" from tally entries with `wrong > 0`; no percentages.
- Meet review grid centered (CSS).
- Tests: drill results text and Enter continues; "drill again" resets the counter; done shows no `%`; "worth another look" hidden when there are no misses and listed after a miss; progress text after lesson 1 is "1 of 26".
- Commit `feat(lessons): show drill results and turn the done step into a recap`.

### Task 5: Docs, verify, merge

- README tracker "Phase 1 feedback round 3" (ticked).
- Verify in the browser.
- Whole-branch review, then fixes.
- Merge `feat/phase-1-lessons` into `main` locally (owner approved local merges).
