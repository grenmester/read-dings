# Lesson Feedback Round 2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Easy-to-hard drills with a fixed warm-up, clickable lesson steps, a toggleable lesson sidebar, and hints that vanish once answered.

**Architecture:** Drill generation stays a pure function in `src/lib/drill.ts`, now fed a recency-ordered pool from `src/course/course.ts`. Step navigation lives in `LessonPage`. The sidebar is a new component shared by the lesson and practice pages. The hint change is local to `TypingArea`.

**Tech Stack:** unchanged. Package manager: **pnpm** (`pnpm test`, `pnpm build`, `pnpm lint`).

**Spec:** `docs/superpowers/specs/2026-11-30-lesson-feedback-2-design.md`

## Global Constraints

- Phase 1 constraints hold (naming rule, Conventional Commits with the Co-Authored-By trailer, lint + test + build before commits), using pnpm.
- `localStorage` access goes through `src/lib/storage.ts` (`readJson` / `writeJson`).

## Review Focus

1. **Drill for review lesson 17 (26 targets, no prior letters):** valid length, every letter once, no triples. Test in Task 1.
2. **Drill for a lesson whose only earlier letters are a single glyph (lesson 2):** the ramp still works, and there are no triples even when A dominates the end. Test in Task 1.
3. **Clicking the current step "drill":** a fresh drill really remounts (the counter goes back to 1). Test in Task 2.
4. **Sidebar when storage is blocked:** it still toggles (state in memory). Test in Task 3.
5. **Hint after a correct key, then a new miss at the next glyph:** only the new position's hint logic applies. Test in Task 4.

---

### Task 1: Easy-to-hard drill

**Files:** Modify `src/lib/drill.ts`, `src/lib/drill.test.ts`, `src/course/course.ts`, `src/course/course.test.ts`, `src/pages/lesson/DrillStep.tsx`

**Interfaces:**
- `function priorByRecency(id: number): Letter[]` (course.ts): earlier letters, newest-learned first (a letter's age is the first non-review lesson that teaches it; ties in A–Z order). Excludes this lesson's targets.
- `function targetsByRecency(lesson: Lesson): Letter[]`: for review lessons, the targets newest-learned first; for other lessons, `lesson.targets`.
- `interface DrillPlan { targets: Letter[]; prior: Letter[]; contrast: Letter[]; review: boolean }`
- `function createDrill(plan: DrillPlan, seed: number, rng: Rng, length = 16): DrillState`. Prompts `[0, 6)` use `seededRng(seed)`; the rest use `rng`. Size = `max(length, targets.length)`.
  - Non-review: prompts 0–2 are always targets. After that, P(prior) = 0.6 × k / (size − 1). Prior picks use a recency window: the center index is `f × (P − 1)`, the weight is `max(0.15, 1 − |i − c| / max(1, P / 2))`, and contrast letters get ×3.
  - Review: the whole pool is the targets in recency order, picked with the same window and no prior/target split.
  - No letter 3 times in a row (redraw up to 20 tries). A coverage pass then makes each target appear `min(2, floor(size / targets))` times by replacing over-represented letters, without creating triples.
- `DrillStep` builds the plan with `hasDrill`-style data and `seed = lesson.id`.

- [ ] **Step 1: Failing tests** (drill.test.ts; replace the old createDrill tests)
  - warm-up is fixed: `createDrill(plan2, 2, seededRng(1)).queue.slice(0, 6)` equals the same call with `seededRng(99)`; the full queues differ.
  - the first 3 prompts are targets (lessons 2, 9, 15 plans).
  - lesson 2 plan: the number of A's in the second half is greater than in the first half (over 20 seeds summed).
  - lesson 15 plan: across 20 seeds, the mean recency index of prior picks in the second half is greater than in the first half.
  - no triples (all 17 lessons × 10 seeds).
  - coverage: each target appears ≥ 2 times (lessons 8, 15); lesson 17 has length 26 and contains every letter.
  - existing re-queue, cap and case tests kept (built on a plan).
  - course.test.ts: `priorByRecency(9)` starts with `B, C, D` (lesson 8) and ends with `A`; `targetsByRecency(getLesson(7)!)` is `['Y', 'U', 'O', 'I', 'E', 'A']`.
- [ ] **Step 2:** `pnpm test` → FAIL. **Step 3:** implement. **Step 4:** → PASS.
- [ ] **Step 5: Commit** `feat(lessons): make drills go from new glyphs to older ones`

### Task 2: Clickable steps

**Files:** Modify `src/pages/LessonPage.tsx`, `src/pages/LessonPage.test.tsx`, `src/styles.css`

**Interfaces:** step labels become `<button>`s inside the `steps` list; `aria-current="step"` on the current one; "done" is `disabled` until the read step has finished once. The drill remounts via a `drillRun` counter used as its `key`.

- [ ] **Step 1: Failing tests**: from read (lesson 2), clicking "drill" shows `type the letter`; "done" is disabled before reading finishes; clicking "drill" while drilling resets the counter to `1 /`; after finishing read, "done" is enabled.
- [ ] Steps 2–4: FAIL → implement → PASS. **Commit** `feat(lessons): let learners jump between lesson steps`

### Task 3: Lesson sidebar

**Files:** Create `src/components/LessonSidebar.tsx`, `src/components/LessonSidebar.test.tsx`, `src/lib/sidebar.ts`. Modify `src/pages/LessonPage.tsx`, `src/pages/PracticePage.tsx`, `src/pages/Home.tsx` (reuse the grouped list if that's simple), `src/styles.css`

**Interfaces:**
- `loadSidebarOpen(): boolean` (default `matchMedia('(min-width: 1200px)')`, false without matchMedia) and `saveSidebarOpen(open: boolean): void`.
- `<LessonSidebar currentId={number} />` renders a toggle button `aria-label="lessons"` with `aria-expanded`, and a `<nav aria-label="all lessons">` with 17 links (`aria-current="page"` on the current one, ✓ on completed lessons). Picking a link closes it when `matchMedia('(min-width: 1200px)')` doesn't match.

- [ ] **Step 1: Failing tests**: the toggle opens and closes the nav; the open state persists across a re-render via storage; the current lesson has `aria-current`; clicking lesson 1 from lesson 3 navigates to lesson 1's meet step; with throwing storage, the toggle still works.
- [ ] Steps 2–4. **Commit** `feat(lessons): add a toggleable lesson sidebar`

### Task 4: Hint vanishes once answered

**Files:** Modify `src/components/TypingArea.tsx`, `src/components/TypingArea.test.tsx`

- [ ] **Step 1: Failing test**: `text="CAB"`, targets `A`, strict. Type `cxx` and the hint `A` shows; type `a` and `.hint` is gone.
- [ ] Steps 2–4. **Commit** `fix(typing): hide the hint once the glyph is typed correctly`

### Task 5: Docs and verification

- [ ] README tracker: add "Phase 1 feedback round 2" (ticked). Play lessons 2, 9 and 15 and check the sidebar at 375px and 1280px. `pnpm lint && pnpm test && pnpm build`.
- [ ] **Commit** `docs: record lesson feedback round 2`
