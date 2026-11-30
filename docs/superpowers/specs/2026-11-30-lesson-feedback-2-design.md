# Lesson feedback round 2: design

Date: 2026-11-30
Status: approved
Builds on: `2026-11-30-read-dings-design.md`, `2026-11-30-lesson-feedback-design.md`

## Why

Second play-through by the owner (lessons 2 and 3):

1. Drills felt predictable: A and E alternating, then all E's. Drills should start easy
   and end hard, and you should have to think.
2. There was no way to go back to a step (for example, more drill while reading).
3. There was no quick way to jump between lessons (for example, back to lesson 1
   after lesson 3).
4. The hint letter under a glyph stayed after you typed it correctly, so you could keep
   leaning on it.

## Decisions

### 1. Drills start easy and end hard

- **Fixed warm-up, then random.** The first 6 prompts are the same on every visit to
  a lesson (seeded by the lesson id). The rest are random each run, so "more drill"
  never repeats the same order.
- **New glyphs first.** The first 3 prompts are always this lesson's new glyphs. After
  that, the chance of an earlier glyph rises steadily, from 0% to 60% by the last prompt.
- **Recent before old.** Earlier glyphs are drawn by how recently they were learned.
  Near the start you get letters from the last few lessons; near the end, the oldest
  ones. In family lessons, the look-alike you already know (the `contrast` letters) is
  weighted ×3.
- **Review lessons** (7, 11, 16, 17) draw only their own targets, from the most
  recently learned at the start to the oldest at the end.
- **Rules kept:** never the same glyph 3 times in a row. Every target appears at least
  twice when there is room (once in lesson 17). A miss is still re-queued.

### 2. Clickable steps

The "meet · drill · read · done" labels become buttons. Meet, drill and read are
always available; clicking drill (even while on drill) starts a fresh drill. "done" is
enabled only after the read step has been finished once in this visit.

### 3. Lesson sidebar

- **Where:** a "lessons" toggle in the lesson and practice headers opens a sidebar
  listing every lesson by section.
- **Contents:** checkmarks on completed lessons, and the current lesson highlighted.
  Clicking a lesson goes to it.
- **Remembered:** whether it's open is saved (`read-dings:sidebar`). The default is
  open on wide screens (≥ 1200px) and closed otherwise.
- **Wide screens:** it sits in the left margin.
- **Narrow screens:** it overlays the page and closes when you pick a lesson.

### 4. Hint disappears once answered

In strict typing, a glyph's hint letter shows only until that position is typed
correctly.

## Out of scope

Phrase content fixes from the round 1 review (the owner will edit phrases), Phase 2
modes.
