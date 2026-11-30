# Lesson Feedback Round 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make lessons teach better: skip one-glyph drills, block mistakes in the read step, use only target-letter words in practice, and ramp phrases from easy (context helps) to hard (must know the glyph).

**Architecture:** Changes in existing modules: `pickWords` filtering (`src/lib/words.ts`), a `strict` mode in `TypingArea` with a miss-based tally (`src/lib/typing.ts`), a new phrase data shape in `src/course/`, and read/drill step wiring in `src/pages/`.

**Tech Stack:** unchanged (React 19, TypeScript, Vitest, Testing Library).

**Spec:** `docs/superpowers/specs/2026-11-30-lesson-feedback-design.md` (builds on `2026-11-30-read-dings-design.md`)

## Global Constraints

- Everything in the Phase 1 plan's Global Constraints still holds (naming rule, Conventional Commits with the Co-Authored-By trailer, test + build + lint before commits).
- Practice (`PracticePage`) stays forgiving: no strict mode there.
- Strict mode: wrong keys are never appended; Enter cannot finish early; hint letter after 2 misses at a position.

## Review Focus

1. **Strict mode on phones:** the hidden input's value must never contain a wrong character (the on-screen keyboard may send a whole replaced string via `onChange`). Test in Task 2.
2. **Case in strict mode:** lowercase input is accepted for uppercase text. Test in Task 2.
3. **Backspace in strict mode:** no-op (nothing wrong is ever typed); must not crash or un-complete. Test in Task 2.
4. **Lesson with no drill:** step indicator and flow skip straight from meet to read without a flash of an empty drill. Test in Task 4.
5. **Practice with a lesson whose letters appear in few words:** never an empty or short stream. Test in Task 1.

---

### Task 1: Practice uses only target-letter words

**Files:** Modify `src/lib/words.ts`, `src/lib/words.test.ts`

**Interfaces:** `pickWords(targets, count, rng, words?)` — same signature; draws only from words containing ≥ 1 target letter, falling back to all `words` when none match. Remove the weighting (no longer needed).

- [ ] **Step 1: Write failing tests**

```ts
test('pickWords only uses words containing a target letter', () => {
  const picked = pickWords(new Set(['A']), 100, seededRng(1))
  expect(picked).toHaveLength(100)
  for (const w of picked) expect(w).toContain('A')
})
test('pickWords falls back to all words when none contain a target', () => {
  expect(pickWords(new Set(['Q']), 5, seededRng(1), ['CAT', 'DOG'])).toHaveLength(5)
})
```
Replace the old "favours target words" test with: every word in `pickWords(new Set(['Q']), 50, seededRng(7))` contains `Q`, and no word repeats back to back.

- [ ] **Step 2:** `npx vitest run src/lib/words` → FAIL. **Step 3:** implement. **Step 4:** → PASS.
- [ ] **Step 5: Commit** `feat(practice): use only words containing the lesson's letters`

---

### Task 2: Strict typing mode

**Files:** Modify `src/lib/typing.ts`, `src/lib/typing.test.ts`, `src/components/TypingArea.tsx`, `src/components/TypingArea.test.tsx`, `src/components/DingsText.tsx`, `src/styles.css`

**Interfaces:**
- `function tallyMisses(expected: string, misses: readonly number[], targets: ReadonlySet<Letter>): GlyphTally` — for each target position `i`: right if `misses[i]` is 0/undefined, else wrong (once).
- `TypingArea` gains `strict?: boolean`. In strict mode `onComplete(typed, misses)` is called with `misses: number[]` (per position). Forgiving mode calls `onComplete(typed, [])`. Signature: `onComplete: (typed: string, misses: number[]) => void`.
- `DingsText` gains `hints?: boolean[]` (show the English letter under a glyph cell) and `flash?: number` (index of a cell to flash red, class `flash`).

- [ ] **Step 1: Write failing tests**

```ts
// typing.test.ts
test('tallyMisses counts a target right only with no misses', () => {
  expect(tallyMisses('CAB', [0, 2, 0], new Set(['A', 'B']))).toEqual({
    A: { right: 0, wrong: 1 }, B: { right: 1, wrong: 0 },
  })
})
```
```tsx
// TypingArea.test.tsx
test('strict mode rejects wrong keys and completes only when correct', async () => {
  const done = vi.fn()
  render(<TypingArea text="CAB" targets={new Set(['A'])} onComplete={done} strict autoFocus />)
  const input = screen.getByLabelText('type the text')
  await userEvent.keyboard('cx')
  expect(input).toHaveValue('c')
  await userEvent.keyboard('{Enter}')
  expect(done).not.toHaveBeenCalled()
  await userEvent.keyboard('ab')
  expect(done).toHaveBeenCalledWith('cab', [0, 1, 0])
})
test('strict mode shows the letter after two misses on a glyph', async () => {
  const { container } = render(<TypingArea text="CAB" targets={new Set(['A'])} onComplete={() => {}} strict autoFocus />)
  await userEvent.keyboard('cxx')
  expect(container.querySelector('.cell .hint')).toHaveTextContent('A')
})
test('strict mode backspace is a no-op', async () => {
  render(<TypingArea text="CAB" targets={new Set()} onComplete={() => {}} strict autoFocus />)
  await userEvent.keyboard('c{Backspace}')
  expect(screen.getByLabelText('type the text')).toHaveValue('c')
})
```

- [ ] **Step 2:** run → FAIL. **Step 3:** implement. In strict `onChange`, take only the newly appended character(s) beyond `typed`; accept each char that matches `text[typed.length]` case-insensitively, otherwise bump `misses[pos]`, set `flash=pos` (cleared after ~250ms) and stop. Ignore deletions. **Step 4:** → PASS (whole suite: existing ReadStep/Practice callers still compile with the new `onComplete` signature).
- [ ] **Step 5: Commit** `feat(typing): add strict mode that blocks wrong keys`

---

### Task 3: Easy and hard phrase banks

**Files:** Modify `src/course/types.ts`, `src/course/course.ts`, `src/course/course.test.ts`

**Interfaces:** `Lesson.phrases: { easy: string[]; hard: string[] }`.

Content rules (tests): non-review lessons 8–15 easy and 8–15 hard; review lessons 0 easy and 15–30 hard; A–Z + single spaces; 8–40 chars; ≥ 2 target-letter hits (review ≥ 3); no duplicates across easy+hard.

Writing rules (owner reviews; not machine-checked): **easy** = each target sits in a word where only that letter makes a real word (ANGEL, BANANA); **hard** = target glyphs sit in words where another letter would also make a real word (AND/END, BAD/BED, CAT/COT, MAN/MEN), preferring swaps to other letters of the same lesson in reviews.

- [ ] **Step 1:** update `course.test.ts` to the new rules → FAIL (shape mismatch).
- [ ] **Step 2:** rewrite all 17 phrase banks to the new shape and writing rules.
- [ ] **Step 3:** → PASS.
- [ ] **Step 4: Commit** `feat(course): split phrase banks into easy and hard`

---

### Task 4: Lesson flow wiring

**Files:** Modify `src/pages/LessonPage.tsx`, `src/pages/lesson/ReadStep.tsx`, `src/pages/LessonPage.test.tsx`, `src/course/course.ts` (add `hasDrill`)

**Interfaces:** `function hasDrill(lesson: Lesson): boolean` — false when the lesson has one target and `priorLetters(lesson.id)` is empty.

Read items: anchor line, then (non-review) 2 random easy + 2 random hard, or (review) 4 random hard. `TypingArea` rendered with `strict`; tally via `tallyMisses`.

- [ ] **Step 1: Write failing tests**

```tsx
test('lesson 1 skips the drill and goes straight to reading', async () => {
  renderAt('/learn/1')
  expect(screen.queryByText('drill')).not.toBeInTheDocument()
  await userEvent.keyboard('{Enter}')
  expect(screen.getByTestId('typing-area')).toBeInTheDocument()
})
test('lesson 2 still has a drill', async () => {
  renderAt('/learn/2')
  await userEvent.keyboard('{Enter}')
  expect(screen.getByLabelText('type the letter')).toBeInTheDocument()
})
test('read step uses anchors, then two easy, then two hard phrases', async () => {
  // lesson 1: no drill
  renderAt('/learn/1')
  await userEvent.keyboard('{Enter}')
  const lesson = getLesson(1)!
  const seen: string[] = []
  for (let i = 0; i < 5; i++) {
    const text = screen.getByTestId('typing-area').dataset.text!
    seen.push(text)
    await userEvent.keyboard(text.toLowerCase())
  }
  expect(seen[0]).toBe(lesson.anchorWords.join(' '))
  expect(lesson.phrases.easy).toEqual(expect.arrayContaining(seen.slice(1, 3)))
  expect(lesson.phrases.hard).toEqual(expect.arrayContaining(seen.slice(3, 5)))
})
test('a wrong key in the read step is blocked', async () => { /* lesson 1 → Enter → type a wrong char → input value unchanged */ })
```
Update the existing end-to-end test (lesson 1 has no drill now) and the "wrong drill answer" test (use lesson 2).

- [ ] **Step 2:** run → FAIL. **Step 3:** implement. **Step 4:** → PASS.
- [ ] **Step 5: Commit** `feat(lessons): skip one-glyph drills and ramp read phrases from easy to hard`

---

### Task 5: Docs and verification

- [ ] Update `README.md` tracker (add a "Feedback round 1" checklist under Phase 1, ticked) and the Phase 1 design's lesson-flow section to point at the feedback design.
- [ ] `npm run lint && npm test && npm run build` pass; play lessons 1, 2 and 7 in the browser.
- [ ] **Commit** `docs: record lesson feedback round 1`
