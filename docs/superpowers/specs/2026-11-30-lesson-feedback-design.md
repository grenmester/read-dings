# Lesson feedback round 1: design

Date: 2026-11-30
Status: draft for approval
Builds on: `2026-11-30-read-dings-design.md` (Phase 1)

## Why

The owner played through the Phase 1 prototype and found four ways the lessons teach
less than they could:

1. Lesson 1's drill asks for A sixteen times, which teaches nothing.
2. The reading step lets you type through mistakes, so a wrong answer can still
   "complete" a phrase.
3. Lesson practice includes words without the lesson's letters, which don't help.
4. Every phrase is the same difficulty. Early phrases should let context help, and
   later ones should force you to actually know the glyph.

## Decisions

### 1. Skip pointless drills

The drill step is skipped when every prompt would be the same glyph: the lesson has one
target and no earlier letters. Today that is only lesson 1. The step indicator leaves
"drill" out for that lesson. Lessons 2–6 keep their drill, because it mixes in vowels
learned earlier.

### 2. Lessons block mistakes; practice stays forgiving (option C)

- **Read step (lessons): strict typing.** A wrong key is not accepted. The cell flashes
  red and the caret stays put. After 2 misses at the same position, the English letter
  appears under that glyph as a hint. Enter cannot finish a phrase early, and the phrase
  completes only when it's typed correctly.
- **Scoring in strict mode:** a target glyph counts as *right* only if it was typed
  correctly on the first try; any miss at that position counts it as *wrong* once.
- **Drill step:** unchanged. A miss already shows the answer and re-queues the glyph.
- **Practice: unchanged.** It stays forgiving and scored (WPM plus accuracy), like
  typings.gg.

### 3. Practice uses only words that contain a target letter

`pickWords` draws only from words containing at least one target letter, falling back
to the whole list if none match. This applies to every lesson, not just lesson 1.

### 4. Easy and hard phrases (option 1)

Each lesson's phrase bank splits into two kinds:

- **Easy:** each target glyph sits in a word where only that letter makes a real word,
  so context can carry you (lesson 1: "ANGEL", "BANANA").
- **Hard:** the target glyphs sit in words where another letter would also make a real
  word, so you have to know the glyph ("_ND" could be AND or END; BAD/BED, CAT/COT,
  MAN/MEN). In review lessons, the swap should go to another letter in that same lesson
  where possible.

Read step order:

- **Lessons that introduce new glyphs:** the anchor-word line, then 2 easy phrases, then
  2 hard phrases. It ramps up within the lesson.
- **Review lessons (7, 11, 16, 17):** the anchor-word line, then 4 hard phrases.

Data shape: `Lesson.phrases` becomes `{ easy: string[]; hard: string[] }`. Content rules,
checked by tests:

- Non-review lessons: 8–15 easy and 8–15 hard phrases.
- Review lessons: no easy phrases, 15–30 hard phrases.

The existing rules still apply: A–Z and single spaces only, 8–40 characters, at least
2 target letters (3 in review lessons), no duplicates.

Whether a phrase is easy or hard isn't checked automatically, since that would need a
full dictionary. I write the phrases to the rule, and the owner reviews them.

## Approaches considered

- **Strictness:** block mistakes, or retry phrases below an accuracy cutoff, or both
  split by mode. The owner chose to block mistakes in lessons and keep practice forgiving.
- **Difficulty ramp:** ramp content (easy, then hard) with mistakes blocked throughout,
  ramp strictness instead, or ramp both. The owner chose to ramp content.

## Out of scope

Practice difficulty settings, the deferred minors from the Phase 1 review, and any
other modes.
