# read-dings Phase 1 (Guided Lessons Prototype) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a deployable static site where a beginner learns all 26 uppercase dings glyphs through 17 guided lessons (meet → drill → read → done), with per-lesson typing practice and saved progress.

**Architecture:** A Vite + React + TypeScript SPA. Pure logic (text-to-glyph segmentation, typing scoring, drill queue, word picking, progress) lives in `src/lib/` and is unit tested with Vitest. Glyphs are SVG inner-markup strings keyed by letter, so the same data can later feed PNG export. Course content lives in data files under `src/course/` and is validated by tests. Pages and components in `src/pages/` and `src/components/` stay thin.

**Tech Stack:** Vite 8, React 19, TypeScript, React Router 7 (`react-router`), Vitest + @testing-library/react + jsdom, ESLint (Vite template default), `@tabler/icons` (dev dependency, SVG source only). Deployed on Vercel.

**Spec:** `docs/superpowers/specs/2026-11-30-read-dings-design.md`

## Global Constraints

- Never name the original font or its owner anywhere: code, comments, docs, commit messages, site copy. The writing system is "dings"; the site is "read-dings" (lowercase).
- No third-party font files; no tracing font outlines. Glyphs are Tabler Icons (MIT) plus 5 custom SVGs (B, V, W, X, Z) on a 24×24 grid, `fill="none"`, `stroke="currentColor"`, `stroke-width="2"`, round caps and joins.
- Glyphs keyed by ASCII uppercase letter with a short name. No Unicode mapping stored.
- Static site, no backend, no accounts. `localStorage` access always wrapped in try/catch; the site must work without it.
- All 17 lessons open from the start; no pass mark; a lesson is complete when all its steps are finished.
- Only a lesson's target letters render as glyphs; all other letters render as uppercase English.
- Typing comparison is case-insensitive.
- Keyboard-first (Enter continue, Tab restart, Esc exit); works at phone width (≥320px) with the on-screen keyboard.
- Phase 1 nav shows only `read-dings` (home) and `learn`; unbuilt modes are hidden.
- Third-party assets credited in `THIRD_PARTY_NOTICES.md`.
- Conventional Commits, one coherent change per commit; run `npm test` and `npm run build` (includes type check) before each commit. Every commit message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Phone typing:** tapping the typing area must focus a hidden input that opens the on-screen keyboard, with autocorrect, autocapitalize and spellcheck off (otherwise phones "fix" typed letters). Test in Task 7.
2. **Lowercase input and caps lock:** typing `cat` for `CAT` counts as correct everywhere. Test in Task 3.
3. **Overtyping and backspacing:** typing past the end of a phrase marks extra chars wrong and never crashes; backspace at position 0 is a no-op. Tests in Tasks 3 and 7.
4. **Broken storage:** `localStorage` throwing (private mode) or holding corrupt JSON yields empty progress, never a blank page. Test in Task 5.
5. **Bad lesson URLs:** `/learn/99`, `/learn/abc`, `/learn/0` redirect to `/`. Test in Task 8.

---

## File Structure

```
index.html                       # title "read-dings", meta description
vercel.json                      # SPA rewrite
THIRD_PARTY_NOTICES.md           # Tabler MIT notice
scripts/extract-tabler.mjs       # one-off: copies Tabler SVG markup into src/glyphs/tabler.generated.ts
src/
  main.tsx, App.tsx              # router + layout
  styles.css                     # tokens, themes, base styles
  glyphs/
    tabler.generated.ts          # generated, committed
    custom.ts                    # 5 hand-drawn glyphs
    glyphs.ts                    # Letter type, GLYPHS, isLetter
    Glyph.tsx                    # <Glyph letter size />
  course/
    types.ts                     # Lesson, Section types
    course.ts                    # COURSE: 17 lessons (order, targets, contrast, anchor words, phrases)
    tricks.ts                    # TRICKS: Record<Letter, string>
    course.test.ts               # content validation
  data/
    words.ts                     # WORDS: common English words, written for this project
  lib/
    rng.ts                       # seeded RNG
    dings.ts                     # text → segments
    typing.ts                    # char states, accuracy, WPM, per-glyph tally
    drill.ts                     # drill queue state machine
    words.ts                     # pickWords
    progress.ts                  # load/save progress, nextLessonId
    theme.ts                     # theme load/save/apply
    *.test.ts
  components/
    Layout.tsx                   # nav, theme toggle, footer
    DingsText.tsx                # renders segments (optionally with char states)
    TypingArea.tsx               # hidden input + DingsText with live states
  pages/
    Home.tsx
    LessonPage.tsx               # step state machine
    lesson/MeetStep.tsx, DrillStep.tsx, ReadStep.tsx, DoneStep.tsx
    PracticePage.tsx
    GlyphSheet.tsx               # dev-only /dev/glyphs, all 26 for visual review
```

---

### Task 1: Scaffold the app

**Files:**
- Create: Vite React-TS template files at repo root, `vercel.json`, `src/App.tsx`, `src/styles.css`, `src/pages/Home.tsx` (placeholder), `src/test/setup.ts`, `src/App.test.tsx`
- Modify: `package.json`, `vite.config.ts`, `index.html`, `.gitignore`

**Interfaces:**
- Produces: `npm test` (vitest run), `npm run build` (`tsc -b && vite build`), `npm run lint`; `<App />` with React Router `BrowserRouter`; CSS custom properties `--bg --fg --muted --accent --error --correct` on `:root`, overridden by `[data-theme="light"]`/`[data-theme="dark"]`.

- [ ] **Step 1: Scaffold**

Run `npm create vite@latest . -- --template react-ts` (repo root is non-empty: keep existing docs/README/LICENSE/CLAUDE.md; let it add files only). Then `npm i react-router` and `npm i -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom @tabler/icons`. Delete template demo assets and CSS. Add `"test": "vitest run"` script; configure `test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' }` in `vite.config.ts` (setup imports `@testing-library/jest-dom/vitest`). Set `<title>read-dings</title>` and a meta description "Learn to read dings, the letter-to-picture symbol alphabet, one glyph at a time."

- [ ] **Step 2: Write the failing test** (`src/App.test.tsx`)

```tsx
test('renders the home page with the site name', () => {
  render(<App />)
  expect(screen.getByRole('link', { name: 'read-dings' })).toBeInTheDocument()
})
```

- [ ] **Step 3: Implement `App`** with routes `/` → `Home` (placeholder `<h1>`), and a minimal header link "read-dings" to `/`. Base `styles.css`: dark default palette (near-black bg, soft off-white fg, muted gray, one accent), light palette, a monospace stack (`"JetBrains Mono", ui-monospace, Menlo, monospace` with Google Fonts JetBrains Mono), centered column `max-width: 900px`, 16px side padding.

- [ ] **Step 4: Add `vercel.json`**

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

- [ ] **Step 5: Verify:** `npm test` PASS, `npm run build` succeeds, `npm run lint` clean.

- [ ] **Step 6: Commit** `build: scaffold vite react app with vitest and vercel config`

---

### Task 2: Glyph set

**Files:**
- Create: `scripts/extract-tabler.mjs`, `src/glyphs/tabler.generated.ts`, `src/glyphs/custom.ts`, `src/glyphs/glyphs.ts`, `src/glyphs/Glyph.tsx`, `src/glyphs/glyphs.test.tsx`, `src/pages/GlyphSheet.tsx`, `THIRD_PARTY_NOTICES.md`
- Modify: `src/App.tsx` (dev route), `package.json` (script `"glyphs": "node scripts/extract-tabler.mjs"`)

**Interfaces:**
- Produces:
  - `type Letter = 'A' | 'B' | ... | 'Z'`, `const LETTERS: readonly Letter[]` (A–Z order)
  - `interface GlyphDef { letter: Letter; name: string; svg: string }` — `svg` is the inner markup of a 24×24 SVG
  - `const GLYPHS: Record<Letter, GlyphDef>`
  - `function isLetter(ch: string): ch is Letter` (uppercase A–Z only)
  - `<Glyph letter={Letter} size?={number /* px, default 1em */} label?={string} />` — renders `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`; `role="img"` + `aria-label` when `label` given, otherwise `aria-hidden="true"` (so quizzes don't leak answers to screen readers).

Tabler icon per letter (copy exactly): A `hand-two-fingers`, C `thumb-up`, D `thumb-down`, E `hand-finger-left`, F `hand-finger-right`, G `hand-finger`, H `hand-finger-down`, I `hand-stop`, J `mood-smile`, K `mood-empty`, L `mood-sad`, M `bomb`, N `skull`, O `flag`, P `pennant`, Q `plane`, R `sun`, S `droplet`, T `snowflake`, U `cross`, Y `jewish-star`.

Names (copy exactly): A victory hand, B ok hand, C thumbs up, D thumbs down, E pointing left, F pointing right, G pointing up, H pointing down, I raised hand, J smile, K neutral face, L frown, M bomb, N skull, O white flag, P pennant, Q airplane, R sun, S droplet, T snowflake, U cross, V shadowed cross, W celtic cross, X maltese cross, Y six-pointed star, Z star and crescent.

- [ ] **Step 1: Write `scripts/extract-tabler.mjs`**: reads `node_modules/@tabler/icons/icons/outline/<name>.svg` for each mapping above, drops the outer `<svg>` and the `<path stroke="none" d="M0 0h24v24H0z" fill="none"/>` frame, writes `src/glyphs/tabler.generated.ts` exporting `TABLER_SVG: Record<string, string>` keyed by letter, with a header comment "Generated from Tabler Icons (MIT). Do not edit; run npm run glyphs." Run it.

- [ ] **Step 2: Draw the 5 custom glyphs in `src/glyphs/custom.ts`** (`CUSTOM_SVG: Record<'B'|'V'|'W'|'X'|'Z', string>`), matching Tabler's style:
  - B ok hand: thumb and index forming a circle, three fingers up.
  - V shadowed cross: Latin cross outline with an offset second outline (drop-shadow look), clearly heavier than U's single-stroke `cross`.
  - W celtic cross: Latin cross with a ring around the intersection.
  - X maltese cross: four arrowhead/V-notched arms meeting at the center.
  - Z star and crescent: crescent open to the right with a small five-point star in the opening.

- [ ] **Step 3: Write the failing tests** (`src/glyphs/glyphs.test.tsx`)

```tsx
test('every letter A-Z has a named glyph with markup', () => {
  expect(LETTERS).toHaveLength(26)
  for (const l of LETTERS) {
    expect(GLYPHS[l].letter).toBe(l)
    expect(GLYPHS[l].name.length).toBeGreaterThan(0)
    expect(GLYPHS[l].svg).toMatch(/<(path|circle|line|polyline|rect|ellipse)/)
  }
})
test('no two letters share the same svg', () => {
  expect(new Set(LETTERS.map(l => GLYPHS[l].svg)).size).toBe(26)
})
test('isLetter accepts only uppercase A-Z', () => {
  expect(isLetter('A')).toBe(true); expect(isLetter('a')).toBe(false)
  expect(isLetter(' ')).toBe(false); expect(isLetter('AB')).toBe(false)
})
test('Glyph is hidden from screen readers unless labelled', () => {
  const { container, rerender } = render(<Glyph letter="A" />)
  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  rerender(<Glyph letter="A" label="victory hand" />)
  expect(screen.getByRole('img', { name: 'victory hand' })).toBeInTheDocument()
})
```

- [ ] **Step 4: Run** `npm test` — FAIL (modules missing).
- [ ] **Step 5: Implement `glyphs.ts` and `Glyph.tsx`** (Glyph uses `dangerouslySetInnerHTML` with the trusted, bundled markup).
- [ ] **Step 6: Run** `npm test` — PASS.
- [ ] **Step 7: Add `GlyphSheet`** at `/dev/glyphs`, registered only when `import.meta.env.DEV`: a 26-cell grid with each glyph at 64px, its letter and name. Run `npm run dev`, open `/dev/glyphs`, and check that the 5 custom glyphs match Tabler's stroke weight and that U/V/W/X are distinguishable at 24px. Fix drawings until they are.
- [ ] **Step 8: Write `THIRD_PARTY_NOTICES.md`** with the Tabler Icons MIT license text (copy from `node_modules/@tabler/icons/LICENSE`).
- [ ] **Step 9: Commit** `feat(glyphs): add uppercase glyph set from tabler icons plus custom glyphs`

---

### Task 3: Core text logic (rng, segments, typing)

**Files:**
- Create: `src/lib/rng.ts`, `src/lib/dings.ts`, `src/lib/typing.ts`, `src/lib/dings.test.ts`, `src/lib/typing.test.ts`

**Interfaces:**
- Consumes: `Letter`, `isLetter` (Task 2)
- Produces:
  - `type Rng = () => number` (in [0,1)); `function seededRng(seed: number): Rng` (mulberry32); `function shuffle<T>(items: readonly T[], rng: Rng): T[]`
  - `type Segment = { kind: 'glyph'; letter: Letter } | { kind: 'text'; char: string }`
  - `function toSegments(text: string, targets: ReadonlySet<Letter>): Segment[]` — uppercases the text first; one segment per character
  - `type CharState = 'pending' | 'correct' | 'wrong'`
  - `function charStates(expected: string, typed: string): CharState[]` — length `expected.length`; compares case-insensitively; positions past `typed.length` are `pending`
  - `function extraCount(expected: string, typed: string): number` — `max(0, typed.length - expected.length)`
  - `function accuracy(expected: string, typed: string): number` — correct chars ÷ max(typed.length, 1), in [0,1]; extra chars count as wrong
  - `function wpm(correctChars: number, ms: number): number` — `(correctChars / 5) / (ms / 60000)`, rounded; 0 when `ms <= 0`
  - `type GlyphTally = Partial<Record<Letter, { right: number; wrong: number }>>`
  - `function tallyGlyphs(expected: string, typed: string, targets: ReadonlySet<Letter>): GlyphTally` — counts only positions whose expected (uppercased) char is a target
  - `function mergeTallies(a: GlyphTally, b: GlyphTally): GlyphTally`

- [ ] **Step 1: Write the failing tests**

```ts
// dings.test.ts
test('only target letters become glyphs; text is uppercased', () => {
  expect(toSegments('a cab', new Set(['A']))).toEqual([
    { kind: 'glyph', letter: 'A' }, { kind: 'text', char: ' ' },
    { kind: 'text', char: 'C' }, { kind: 'glyph', letter: 'A' }, { kind: 'text', char: 'B' },
  ])
})
test('seededRng is deterministic', () => {
  expect(seededRng(1)()).toBe(seededRng(1)())
})
// typing.test.ts
test('charStates is case-insensitive', () => {
  expect(charStates('CAT', 'cAx')).toEqual(['correct', 'correct', 'wrong'])
})
test('untyped positions are pending', () => {
  expect(charStates('CAT', 'C')).toEqual(['correct', 'pending', 'pending'])
})
test('overtyping does not throw and counts as wrong', () => {
  expect(charStates('HI', 'HIYA')).toEqual(['correct', 'correct'])
  expect(extraCount('HI', 'HIYA')).toBe(2)
  expect(accuracy('HI', 'HIYA')).toBe(0.5)
})
test('accuracy of empty input is 0, not NaN', () => {
  expect(accuracy('HI', '')).toBe(0)
})
test('wpm', () => {
  expect(wpm(50, 60000)).toBe(10); expect(wpm(50, 0)).toBe(0)
})
test('tallyGlyphs counts only target positions', () => {
  expect(tallyGlyphs('A CAB', 'a cxb', new Set(['A', 'B']))).toEqual({
    A: { right: 1, wrong: 1 }, B: { right: 1, wrong: 0 },
  })
})
```

- [ ] **Step 2: Run** `npm test` — FAIL.
- [ ] **Step 3: Implement** the functions above.
- [ ] **Step 4: Run** `npm test` — PASS.
- [ ] **Step 5: Commit** `feat(lib): add glyph segmentation and typing scoring`

---

### Task 4: Course content, words, and pickers

**Files:**
- Create: `src/course/types.ts`, `src/course/course.ts`, `src/course/tricks.ts`, `src/course/course.test.ts`, `src/data/words.ts`, `src/lib/words.ts`, `src/lib/drill.ts`, `src/lib/words.test.ts`, `src/lib/drill.test.ts`

**Interfaces:**
- Consumes: `Letter`, `LETTERS`, `isLetter` (Task 2); `Rng`, `shuffle` (Task 3)
- Produces:
  - `interface Lesson { id: number; section: string; title: string; targets: Letter[]; contrast: Letter[]; review: boolean; anchorWords: string[]; phrases: string[] }`
  - `const COURSE: Lesson[]` (ids 1–17, in order); `function getLesson(id: number): Lesson | undefined`; `function priorLetters(id: number): Letter[]` (union of targets of lessons with smaller id, deduped, excluding this lesson's targets)
  - `const TRICKS: Record<Letter, string>`
  - `const WORDS: readonly string[]` (uppercase A–Z only, 2–8 letters, ≥ 600 words)
  - `function pickWords(targets: ReadonlySet<Letter>, count: number, rng: Rng, words?: readonly string[]): string[]` — weight 6 for words containing ≥ 1 target, 1 otherwise; never the same word twice in a row
  - `interface DrillState { queue: Letter[]; index: number; tally: GlyphTally; lastMiss: Letter | null }`
  - `function createDrill(targets: Letter[], prior: Letter[], rng: Rng, length = 16): DrillState` — about 75% targets / 25% prior (all targets when `prior` is empty); every target appears at least twice; no letter twice in a row when ≥ 2 distinct letters exist
  - `function answerDrill(state: DrillState, input: string): DrillState` — case-insensitive; updates `tally`; on a miss sets `lastMiss` and re-inserts that letter 3 positions later (or at the end); re-queues add at most 8 extra prompts total
  - `function isDrillDone(state: DrillState): boolean`

Course table (targets / contrast / section / title):

| id | targets | contrast | section | title |
|---|---|---|---|---|
| 1 | A | – | vowels | A |
| 2 | E | – | vowels | E |
| 3 | I | – | vowels | I |
| 4 | O | – | vowels | O |
| 5 | U | – | vowels | U |
| 6 | Y | – | vowels | Y |
| 7 | A E I O U Y (review) | – | vowels | review: vowels |
| 8 | B C D | A | hands | hands |
| 9 | F G H | E | hands | pointing |
| 10 | J K L | – | hands | faces |
| 11 | A–L (review) | – | hands | review: A–L |
| 12 | M N | – | symbols | danger |
| 13 | P Q | – | symbols | pennant and plane |
| 14 | R S T | – | symbols | weather |
| 15 | V W X Z | U Y | symbols | crosses and stars |
| 16 | M–Z (review) | – | symbols | review: M–Z |
| 17 | A–Z (review) | – | final | everything |

Tricks: copy the spec's first-draft memory-tricks table, one entry per letter (split family rows, e.g. B "Bravo", C "Cool", D "Dud"; E "Earlier: points left"; R "Rays", S "Splash", T "Tundra"; U "Plain cross: the simplest", V "Shadowed cross: a bit fancier", W "Wheel: the Celtic cross has a ring", X "X-shaped Maltese cross").

Content rules (enforced by tests): phrases and anchor words use only `A–Z` and single spaces; 3–6 anchor words per lesson; 15–30 phrases per lesson; each phrase 8–40 chars; each phrase contains ≥ 2 occurrences of target letters (review lessons ≥ 3); no duplicate phrases within a lesson; phrases are friendly and inoffensive. `WORDS` is written for this project (common everyday words), not copied from a third-party list.

- [ ] **Step 1: Write the failing tests**

```ts
// course.test.ts
test('17 lessons with ids 1..17 and every letter taught', () => {
  expect(COURSE.map(l => l.id)).toEqual([...Array(17)].map((_, i) => i + 1))
  const taught = new Set(COURSE.filter(l => !l.review).flatMap(l => l.targets))
  expect([...taught].sort()).toEqual([...LETTERS])
})
test.each(COURSE)('lesson $id content follows the rules', lesson => {
  const targets = new Set(lesson.targets)
  expect(lesson.anchorWords.length).toBeGreaterThanOrEqual(3)
  expect(lesson.anchorWords.length).toBeLessThanOrEqual(6)
  expect(lesson.phrases.length).toBeGreaterThanOrEqual(15)
  expect(lesson.phrases.length).toBeLessThanOrEqual(30)
  expect(new Set(lesson.phrases).size).toBe(lesson.phrases.length)
  for (const p of [...lesson.phrases, ...lesson.anchorWords]) expect(p).toMatch(/^[A-Z]+( [A-Z]+)*$/)
  for (const p of lesson.phrases) {
    expect(p.length).toBeGreaterThanOrEqual(8); expect(p.length).toBeLessThanOrEqual(40)
    const hits = [...p].filter(c => isLetter(c) && targets.has(c)).length
    expect(hits).toBeGreaterThanOrEqual(lesson.review ? 3 : 2)
  }
})
test('every letter has a trick', () => {
  for (const l of LETTERS) expect(TRICKS[l].length).toBeGreaterThan(0)
})
test('priorLetters', () => {
  expect(priorLetters(1)).toEqual([])
  expect(new Set(priorLetters(8))).toEqual(new Set(['A', 'E', 'I', 'O', 'U', 'Y']))
})
// words.test.ts
test('WORDS are clean', () => {
  expect(WORDS.length).toBeGreaterThanOrEqual(600)
  for (const w of WORDS) expect(w).toMatch(/^[A-Z]{2,8}$/)
})
test('pickWords favours target words and never repeats back to back', () => {
  const picked = pickWords(new Set(['Q']), 200, seededRng(7))
  expect(picked).toHaveLength(200)
  expect(picked.filter(w => w.includes('Q')).length).toBeGreaterThan(20)
  picked.slice(1).forEach((w, i) => expect(w).not.toBe(picked[i]))
})
// drill.test.ts
test('single-target drill with no prior letters still works', () => {
  const d = createDrill(['A'], [], seededRng(1))
  expect(d.queue).toHaveLength(16); expect(new Set(d.queue)).toEqual(new Set(['A']))
})
test('every target appears at least twice; no immediate repeats', () => {
  const d = createDrill(['B', 'C', 'D'], ['A', 'E'], seededRng(2))
  for (const t of ['B', 'C', 'D']) expect(d.queue.filter(l => l === t).length).toBeGreaterThanOrEqual(2)
  d.queue.slice(1).forEach((l, i) => expect(l).not.toBe(d.queue[i]))
})
test('a miss is re-queued and tallied; answers are case-insensitive', () => {
  let d = createDrill(['B', 'C'], [], seededRng(3))
  const first = d.queue[0]; const len = d.queue.length
  d = answerDrill(d, 'z')
  expect(d.tally[first]).toEqual({ right: 0, wrong: 1 })
  expect(d.queue.length).toBe(len + 1); expect(d.lastMiss).toBe(first)
  d = answerDrill(d, d.queue[d.index].toLowerCase())
  expect(d.lastMiss).toBeNull()
})
test('re-queues are capped at 8 extra prompts', () => {
  let d = createDrill(['B', 'C'], [], seededRng(4))
  while (!isDrillDone(d)) d = answerDrill(d, '?')
  expect(d.queue.length).toBeLessThanOrEqual(16 + 8)
})
```

- [ ] **Step 2: Run** `npm test` — FAIL.
- [ ] **Step 3: Implement** `types.ts`, `tricks.ts`, `words.ts` (data), `lib/words.ts`, `lib/drill.ts`, and `course.ts` including all anchor words and phrase banks (e.g. lesson 6 Y: "YOU SAY YES", "YEARLY YOGA"…; lesson 8 BCD: "A BAD CAB", "DAD CAN DANCE"…; lesson 14 RST: "TRUST THE STARS"…).
- [ ] **Step 4: Run** `npm test` — PASS.
- [ ] **Step 5: Commit** in two scoped commits: `feat(lib): add drill queue and weighted word picker` (lib + tests + words), then `feat(course): add 17-lesson uppercase course content` (course files + tests).

---

### Task 5: Progress and theme persistence

**Files:**
- Create: `src/lib/progress.ts`, `src/lib/theme.ts`, `src/lib/progress.test.ts`

**Interfaces:**
- Consumes: `COURSE` (Task 4)
- Produces:
  - `interface Progress { completed: number[] }`
  - `function loadProgress(): Progress` — key `read-dings:progress`; returns `{ completed: [] }` on missing, unparsable, wrong-shaped data, or a throwing `localStorage`; drops ids not in `COURSE`
  - `function markComplete(id: number): Progress` — saves, dedupes, returns the new progress; never throws
  - `function nextLessonId(progress: Progress): number` — first lesson id not completed; `17` if all complete
  - `type Theme = 'dark' | 'light'`; `function loadTheme(): Theme` (key `read-dings:theme`; default from `prefers-color-scheme`, else dark); `function saveTheme(t: Theme): void`; `function applyTheme(t: Theme): void` (sets `document.documentElement.dataset.theme`)

- [ ] **Step 1: Write the failing tests**

```ts
test('corrupt JSON yields empty progress', () => {
  localStorage.setItem('read-dings:progress', '{oops')
  expect(loadProgress()).toEqual({ completed: [] })
})
test('throwing storage yields empty progress and markComplete does not throw', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('denied') })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('denied') })
  expect(loadProgress()).toEqual({ completed: [] })
  expect(() => markComplete(3)).not.toThrow()
})
test('markComplete persists, dedupes, drops unknown ids', () => {
  markComplete(2); markComplete(2)
  localStorage.setItem('read-dings:progress', JSON.stringify({ completed: [2, 99] }))
  expect(loadProgress()).toEqual({ completed: [2] })
})
test('nextLessonId', () => {
  expect(nextLessonId({ completed: [] })).toBe(1)
  expect(nextLessonId({ completed: [1, 2, 4] })).toBe(3)
  expect(nextLessonId({ completed: COURSE.map(l => l.id) })).toBe(17)
})
```

(Clear `localStorage` and restore mocks in `afterEach`.)

- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(lib): add progress and theme persistence`

---

### Task 6: Layout and landing page

**Files:**
- Create: `src/components/Layout.tsx`, `src/components/DingsText.tsx`, `src/pages/Home.test.tsx`
- Modify: `src/App.tsx`, `src/pages/Home.tsx`, `src/styles.css`

**Interfaces:**
- Consumes: `Glyph`, `toSegments`, `Segment`, `CharState`, `COURSE`, `loadProgress`, `nextLessonId`, theme functions
- Produces: `<DingsText segments={Segment[]} states?={CharState[]} caret?={number} />` — renders glyphs at 1em and text chars in equal-width cells so glyphs and letters line up; `states` add classes `correct`/`wrong`/`pending`; `caret` index draws a caret before that cell. `<Layout>` wraps all routes via `<Outlet />`.

Layout: header with `read-dings` (link `/`) and `learn` (link `/`), theme toggle button (`aria-label="toggle theme"`, shows ◐); footer: "MIT · glyphs from Tabler Icons" linking to the GitHub repo's `THIRD_PARTY_NOTICES.md` (URL `https://github.com/grenmester/read-dings/blob/main/THIRD_PARTY_NOTICES.md`).

Home:
- Headline: `toSegments('LEARN TO READ', all 26 letters)` at ~2.5rem; hover or tap/focus toggles it to plain English (it's a `button` with `aria-label="LEARN TO READ"`).
- Subline: "learn to read dings, one glyph at a time"
- Main button: "start lesson 1 →" when no progress, else "continue lesson N →" (`nextLessonId`), linking to `/learn/N`.
- Lesson list grouped by `section` (vowels, hands, symbols, final): each item is a link `/learn/:id` showing id, the lesson's target glyphs (or the title for review lessons), and ✓ when complete.

- [ ] **Step 1: Write the failing tests**

```tsx
test('fresh visitor sees start lesson 1 and all 17 lessons', () => {
  renderAt('/')
  expect(screen.getByRole('link', { name: /start lesson 1/ })).toHaveAttribute('href', '/learn/1')
  expect(screen.getAllByRole('link', { name: /^lesson \d+/ })).toHaveLength(17)
})
test('returning visitor sees continue at the first incomplete lesson', () => {
  localStorage.setItem('read-dings:progress', JSON.stringify({ completed: [1, 2] }))
  renderAt('/')
  expect(screen.getByRole('link', { name: /continue lesson 3/ })).toHaveAttribute('href', '/learn/3')
})
test('headline reveals English when activated', async () => {
  renderAt('/')
  await userEvent.click(screen.getByRole('button', { name: 'LEARN TO READ' }))
  expect(screen.getByText('LEARN TO READ')).toBeVisible()
})
```

(`renderAt(path)` = `render(<MemoryRouter initialEntries={[path]}><AppRoutes/></MemoryRouter>)`; export `AppRoutes` from `App.tsx` so tests can use `MemoryRouter`. Lesson links get `aria-label` "lesson N: title".)

- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS.
- [ ] **Step 5: Check visually** with `npm run dev` at 1280px and 375px widths, dark and light.
- [ ] **Step 6: Commit** `feat(home): add layout, theme toggle, and landing page with lesson list`

---

### Task 7: Typing area component

**Files:**
- Create: `src/components/TypingArea.tsx`, `src/components/TypingArea.test.tsx`

**Interfaces:**
- Consumes: `DingsText`, `toSegments`, `charStates`
- Produces: `<TypingArea text={string} targets={ReadonlySet<Letter>} onComplete={(typed: string) => void} onFirstKey?={() => void} autoFocus? />` — the text is shown with live per-char states and a caret; a visually hidden `<input>` (`autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}`, `aria-label="type the text"`) holds the typed value; clicking/tapping the area focuses it; typing beyond `text.length + 5` is ignored; `onComplete` fires when `typed.length >= text.length` and the last key was not Backspace, or on Enter once anything is typed.

- [ ] **Step 1: Write the failing tests**

```tsx
test('input disables phone autocorrect and focuses on tap', async () => {
  render(<TypingArea text="CAB" targets={new Set(['A'])} onComplete={() => {}} />)
  const input = screen.getByLabelText('type the text')
  expect(input).toHaveAttribute('autocorrect', 'off')
  expect(input).toHaveAttribute('autocapitalize', 'off')
  expect(input).toHaveAttribute('spellcheck', 'false')
  await userEvent.click(screen.getByTestId('typing-area'))
  expect(input).toHaveFocus()
})
test('completes with lowercase input', async () => {
  const done = vi.fn()
  render(<TypingArea text="CAB" targets={new Set(['A'])} onComplete={done} autoFocus />)
  await userEvent.keyboard('cab')
  expect(done).toHaveBeenCalledWith('cab')
})
test('backspace at start is a no-op; overtyping is capped', async () => {
  render(<TypingArea text="HI" targets={new Set()} onComplete={() => {}} autoFocus />)
  await userEvent.keyboard('{Backspace}')
  expect(screen.getByLabelText('type the text')).toHaveValue('')
})
```

- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(typing): add typing area with live per-character feedback`

---

### Task 8: Lesson page (meet, drill, read, done)

**Files:**
- Create: `src/pages/LessonPage.tsx`, `src/pages/lesson/MeetStep.tsx`, `src/pages/lesson/DrillStep.tsx`, `src/pages/lesson/ReadStep.tsx`, `src/pages/lesson/DoneStep.tsx`, `src/pages/LessonPage.test.tsx`
- Modify: `src/App.tsx` (route `/learn/:id`)

**Interfaces:**
- Consumes: `getLesson`, `priorLetters`, `TRICKS`, `GLYPHS`, `Glyph`, `createDrill`, `answerDrill`, `isDrillDone`, `TypingArea`, `tallyGlyphs`, `mergeTallies`, `markComplete`, `shuffle`, `Math.random` as the rng in the page
- Produces: route `/learn/:id`; steps `'meet' | 'drill' | 'read' | 'done'` held in `LessonPage` state with the combined `GlyphTally`.

Behavior:
- Invalid id (not an integer 1–17) → `<Navigate to="/" replace />`.
- Header: "lesson N · title" and a step indicator (meet · drill · read · done). Esc → `/`.
- **Meet:** non-review lessons show each target large (96px) with letter, name, trick; `contrast` glyphs shown smaller with a "you know this one" label; anchor words via `DingsText` at the bottom. Review lessons show a recap grid of all targets with letters. "continue ↵" button; Enter continues.
- **Drill:** glyph at 128px; a single-char input; on each key, `answerDrill`. Right → brief accent flash, next. Wrong → show "it's B" for 900ms, then next. Shows "n / total". When done → read.
- **Read:** items = first anchor-word line (`anchorWords.join(' ')`) then 4 random phrases (`shuffle`). One `TypingArea` per item; on complete, add `tallyGlyphs` and move on; "n / 5".
- **Done:** "lesson complete"; per-glyph accuracy list sorted worst first (glyph, letter, %); buttons "practice this lesson" (`/learn/N/practice`) and "next lesson →" (`/learn/N+1`, or "back to lessons" on lesson 17); Enter = next. `markComplete(id)` called once on entering done.

- [ ] **Step 1: Write the failing tests**

```tsx
test.each(['/learn/99', '/learn/abc', '/learn/0'])('%s redirects home', path => {
  renderAt(path)
  expect(screen.getByRole('link', { name: /start lesson 1/ })).toBeInTheDocument()
})
test('lesson 1 can be completed end to end by keyboard and is saved', async () => {
  renderAt('/learn/1')
  expect(screen.getByText('victory hand')).toBeInTheDocument()
  await userEvent.keyboard('{Enter}')
  for (let i = 0; i < 16; i++) await userEvent.keyboard('a')       // drill: all A
  const lesson = getLesson(1)!
  // read: type whatever text is shown; each item is exposed via data-text on the typing area
  for (let i = 0; i < 5; i++) {
    const text = screen.getByTestId('typing-area').dataset.text!
    await userEvent.keyboard(text.toLowerCase())
  }
  expect(screen.getByText('lesson complete')).toBeInTheDocument()
  expect(loadProgress().completed).toContain(1)
  expect(lesson.targets).toEqual(['A'])
})
test('a wrong drill answer shows the correct letter', async () => {
  renderAt('/learn/1')
  await userEvent.keyboard('{Enter}z')
  expect(screen.getByText(/it's A/)).toBeInTheDocument()
})
```

(`TypingArea` exposes `data-testid="typing-area"` and `data-text={text}`. Use fake timers or `findBy` for the 900ms miss delay.)

- [ ] **Step 2: Run** — FAIL. **Step 3: Implement** the page and four steps. **Step 4: Run** — PASS.
- [ ] **Step 5: Manually play lessons 1, 9 and 15** in `npm run dev` at desktop and 375px widths.
- [ ] **Step 6: Commit** `feat(lessons): add lesson flow with meet, drill, read, and done steps`

---

### Task 9: Per-lesson practice

**Files:**
- Create: `src/pages/PracticePage.tsx`, `src/pages/PracticePage.test.tsx`
- Modify: `src/App.tsx` (route `/learn/:id/practice`)

**Interfaces:**
- Consumes: `getLesson`, `pickWords`, `TypingArea`, `accuracy`, `charStates`, `wpm`
- Produces: route `/learn/:id/practice`.

Behavior: invalid id → `/`. Shows "lesson N practice" and a 25-word stream (`pickWords(targets, 25, Math.random).join(' ')`) in a `TypingArea`. The timer starts on first key (`onFirstKey`). On complete: show "WPM" (correct chars, elapsed ms) and "accuracy %", plus "restart (tab)" and "back to lesson (esc)". Tab → new word stream; Esc → `/learn/N`. Done step's "practice this lesson" lands here.

- [ ] **Step 1: Write the failing tests**

```tsx
test('practice shows results after typing the stream and restarts with tab', async () => {
  renderAt('/learn/8/practice')
  const text = screen.getByTestId('typing-area').dataset.text!
  expect(text.split(' ')).toHaveLength(25)
  await userEvent.keyboard(text.toLowerCase())
  expect(screen.getByText(/wpm/i)).toBeInTheDocument()
  expect(screen.getByText(/100%/)).toBeInTheDocument()
  await userEvent.keyboard('{Tab}')
  expect(screen.getByTestId('typing-area')).toBeInTheDocument()
})
test('invalid practice id redirects home', () => {
  renderAt('/learn/42/practice')
  expect(screen.getByRole('link', { name: /start lesson 1/ })).toBeInTheDocument()
})
```

- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(practice): add per-lesson word stream typing practice`

---

### Task 10: Polish, docs, and release check

**Files:**
- Modify: `src/styles.css`, `README.md` (tick Phase 1 items; add "Run locally": `npm i`, `npm run dev`, `npm test`), any component needing a fix found below

- [ ] **Step 1: Responsive and keyboard pass** in `npm run dev`: 320px, 375px, 768px, 1280px; dark and light; no horizontal scroll; complete a lesson without a mouse; focus outlines visible; `prefers-reduced-motion` disables flashes/transitions.
- [ ] **Step 2: Name scan:** search the repo for the original font name and its owner (see CLAUDE.md); there must be no hits.
- [ ] **Step 3: Verify:** `npm run lint && npm test && npm run build` all pass; `npm run preview` and reload a deep link (`/learn/5`) to confirm it renders (Vercel uses the rewrite for the same case).
- [ ] **Step 4: Commit** `style: polish responsive layout and keyboard focus` (if styles changed) and `docs: update readme with phase 1 status and local setup`.
- [ ] **Step 5: Hand off for deploy:** ask the owner to approve creating the public GitHub repo `grenmester/read-dings` and pushing, then link it in Vercel (Framework preset: Vite).
