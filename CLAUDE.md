# CLAUDE.md

Guidance for Claude (and other contributors) working in this repo.

## Project

**read-dings**: a minimal, typings.gg-style website that teaches people to read "dings",
the classic letter-to-picture symbol alphabet. Public repo, portfolio piece, deployed
to Vercel. The full design is in
`docs/superpowers/specs/2026-11-30-read-dings-design.md`; the feature tracker is
the checklist in `docs/ROADMAP.md`. Keep both current when scope changes.

## Stack

- **pnpm** is the package manager (`pnpm install`, `pnpm dev`, `pnpm test`, `pnpm build`,
  `pnpm lint`). Don't use npm or add a `package-lock.json`.
- React + TypeScript + Vite; static SPA on Vercel (no backend)
- React Router for routing; `localStorage` for progress (always wrapped in try/catch;
  the site must work without it)
- Vitest for unit tests on logic

## Glyphs and naming

- Never add any third-party font file, and never trace a font's outlines.
- Glyphs are SVGs: Tabler Icons (MIT) as the base, plus custom glyphs drawn in
  Tabler's style (24×24 grid, 2px stroke, round caps and joins).
- Glyphs are keyed by ASCII letter, each with a short name. No Unicode mapping.
- Credit third-party assets (Tabler, word list) in `THIRD_PARTY_NOTICES.md`.
- Never name the original font or its owner in code, comments, docs, commit messages, or
  visible site copy. The writing system is called "dings"; the site is "read-dings". The one
  exception is page metadata (`src/content/pages.ts`), where the font's name may appear in
  titles and descriptions so people can find the site by searching.

## Content

- Everything specific to this alphabet lives in `src/content/`: glyphs, course (order,
  anchor words, phrase banks), memory tricks, word list, site identity (`site.ts`) and
  alphabet-specific wording (`copy.ts`). The owner tunes it after testing, so don't hardcode
  content in components; the rest of `src/` should stay generic.

## Feedback

- The site's feedback form (`/feedback`) posts to `api/feedback.ts`, a Vercel Function that
  files each submission as an issue in the private `grenmester/feedback` repo, labelled
  `project:read-dings` and `type:<bug|feature|other>`. It needs the
  `FEEDBACK_GITHUB_TOKEN` env var in Vercel.
- To plan a round from feedback: `gh issue list --repo grenmester/feedback --label
  project:read-dings --state open`, group the issues by theme, propose a ranked list, and close
  each issue with a link to the fixing commit once it ships.
- Files in `api/` become routes unless they start with `_` (tests live in `api/_*.test.ts`).

## Commits

- Follow [Conventional Commits](https://www.conventionalcommits.org/):
  `type(scope): summary`, using `feat`, `fix`, `docs`, `style`, `refactor`, `test`,
  `chore`, `build` or `ci`. Keep the summary lowercase and imperative, with no period.
- Commit as you work, but scope each commit to one coherent change (e.g. "add drill
  step", "add glyph set"). Don't commit every tiny edit, and don't lump unrelated
  changes together.
- Keep history linear: rebase feature branches onto `main` and fast-forward
  (`git merge --ff-only`). No merge commits.
- Run tests and the type check before committing code.
- The repo is public: never commit secrets, `.env` files, or personal data.
