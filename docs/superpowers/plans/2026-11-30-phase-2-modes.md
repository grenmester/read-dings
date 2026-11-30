# Phase 2 (Practice Modes) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add flashcards, draw + reveal, the free typing test and the PNG converter, with nav links and the beginner note.

**Spec:** `docs/superpowers/specs/2026-11-30-phase-2-modes-design.md`

**Tech:** unchanged (React 19, TS, Vite, Vitest, React Router); pnpm. Canvas API for drawing and PNG export.

## Global Constraints

- The naming rule, Conventional Commits with the trailer, and `pnpm lint && pnpm test && pnpm build` before every commit.
- localStorage only via `lib/storage.ts`.
- All letters are treated as uppercase glyphs. Digits and punctuation stay plain.

## Review Focus

1. **Letter set "learned" with no completed lessons:** falls back to all letters with a note. It must never be an empty deck or word list. Test in Task 1.
2. **Flashcards / draw phone input:** a tap focuses the hidden input, and autocorrect is off. Test in Task 2.
3. **Draw canvas on touch:** no page scroll while drawing (`touch-action: none`), and a high-DPI canvas isn't blurry. Manual check in Task 3.
4. **Converter with empty, whitespace-only, very long words, or non-ASCII input:** the layout never throws, a long word is hard-wrapped at max columns, and unknown characters pass through. Test in Task 5.
5. **Clipboard image copy unsupported (Firefox, http):** the copy button is hidden, and download still works. Test in Task 5.

---

### Task 1: Nav, routes, beginner note, letter sets

- `Layout` nav: learn, flashcards, draw, type, convert (NavLink with an active style).
- `lib/letterSets.ts`:
  - `learnedLetters(): Letter[]` (targets of completed lessons, A–Z order)
  - `type LetterSet = 'learned' | 'all'`
  - `lettersFor(set): { letters: Letter[]; fellBack: boolean }`
  - `loadLetterSet(mode: string): LetterSet` (default `learned` if any lesson is done, else `all`)
  - `saveLetterSet(mode, set)`
- `components/LetterSetToggle.tsx`: two radio-style buttons (`aria-pressed`) plus a fallback note.
- `components/BeginnerNote.tsx`: hidden when any lesson is complete or `read-dings:beginner-note` is true; × dismisses.
- Placeholder pages for the 4 routes (titles only), so routing can be tested.
- Tests:
  - nav links exist and route
  - the beginner note shows for a fresh visitor, hides after dismissing (remembered), and hides when progress exists
  - `lettersFor('learned')` with no progress falls back to all 26 with `fellBack: true`
  - `learnedLetters` after lessons 1 and 8 is `['A', 'B', 'C', 'D']`
- Commit `feat(modes): add nav, beginner note, and letter sets for practice modes`.

### Task 2: Flashcards

- `lib/deck.ts`:
  - `createDeck(letters, rng)`
  - `currentCard(deck)`
  - `answerCard(deck, input) → { deck, correct }`: a right answer moves the card to the back; a miss re-inserts it 3 later; never the same letter twice in a row when 2+ letters exist
  - `stats { answered, right, streak }`
- `pages/FlashcardsPage.tsx` with the miss display (900 ms), a stats line and the letter set toggle.
- Tests:
  - deck: no immediate repeats over 200 answers
  - a miss returns within 4 cards
  - stats count
  - case-insensitive answers
- Page tests:
  - typing the right letter advances and bumps the stats
  - a wrong letter shows "it's X"
  - input attributes for phones
- Commit `feat(flashcards): add glyph flashcards`.

### Task 3: Draw + reveal

- `components/DrawCanvas.tsx`: pointer events, DPR scaling, theme stroke color, `clear()` via a ref.
- `pages/DrawPage.tsx`: shows a letter prompt from a deck. **reveal** (Space) shows the glyph. **got it** (1 or G) and **missed it** (2 or M) answer the deck and go to the next letter. **clear** (Backspace).
- Tests (jsdom has no canvas drawing, so assert on UI state):
  - reveal shows the glyph
  - got it / missed it advance and update the stats
  - the keyboard shortcuts work
  - the canvas element is present with `touch-action: none` (class)
- Manual browser check of drawing.
- Commit `feat(draw): add draw and reveal mode`.

### Task 4: Free typing test

- `pages/TypePage.tsx`:
  - settings: letter set, length (10, 25 or 50, remembered), reveal as you type (remembered)
  - words from `pickWords(set)`, every letter in the set shown as a glyph
  - forgiving `TypingArea` with results (WPM, accuracy) and Tab to restart
- `TypingArea` gets `revealTyped?: boolean`: correctly typed glyph cells render as text letters.
- Tests:
  - length setting changes the word count
  - with reveal on, a correctly typed glyph cell shows its letter
  - results appear after finishing
- Commit `feat(type): add free typing test`.

### Task 5: Converter

- `lib/convert.ts`: `layoutLines(text: string, maxCols = 24): string[]`. Uppercases letters, wraps at spaces, hard-wraps words longer than `maxCols`, keeps blank lines, and collapses runs of spaces.
- `lib/png.ts`: `renderPng(lines, colors): Promise<Blob>` (canvas; glyphs via `Image` from SVG data URLs).
- `pages/ConvertPage.tsx`:
  - a textarea (max 280) and a live preview (`DingsText` per line)
  - **download PNG**
  - **copy image**, only if `navigator.clipboard?.write && window.ClipboardItem`
  - status text ("copied!" / "downloaded")
- Tests:
  - layout: wrapping, long words, blank input → `[]`, punctuation and digits passthrough, lowercase → uppercase
  - page: the preview shows glyph cells for letters, the copy button is hidden without ClipboardItem, and download calls `renderPng` (mocked module)
- Manual browser check of the PNG output.
- Commit `feat(convert): add text-to-image converter`.

### Task 6: Docs, review, merge

- README tracker (tick Phase 2) and the modes table.
- Whole-branch review, then fixes.
- Merge into `main` locally.
