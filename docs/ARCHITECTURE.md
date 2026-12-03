# Architecture

read-dings is a static React app (React, TypeScript, Vite, React Router) with one Vercel
Function. It's split so the **content** (one alphabet: its glyphs, lessons and wording) is
separate from the **app** (lessons, drills, typing tests, flashcards, drawing, converting),
which works for any alphabet that maps letters to pictures.

## Layout

```
src/
  content/          everything specific to this alphabet; swap this to make another site
    glyphs/         the glyph set: LETTERS, a name per glyph, SVG markup per glyph
    course.ts       the lessons: order, sections, targets, look-alikes, phrases, words
    tricks.ts       one memory trick per glyph
    words.ts        the word list practice and typing tests draw from
    copy.ts         page wording that names the alphabet (landing, intros, share text)
    site.ts         site name, address, author links, localStorage prefix
    pages.ts        each page's title and description, for tabs, search and link previews
  lib/              logic with no UI, unit tested
  components/       reusable UI pieces
  pages/            one per route; lesson/ holds the four lesson steps
  styles.css        all styles; colors come from the theme variables
api/feedback.ts     Vercel Function that files feedback as GitHub issues
public/             static files: preview image, icons, sitemap, robots.txt
scripts/            one-off tools (copying Tabler icons into the glyph set)
```

## How the pieces fit

- **Glyphs.** `content/glyphs/glyphs.ts` maps each letter to `{ name, svg }`, where `svg` is
  the inner markup of a 24×24 stroked icon. `components/Glyph.tsx` draws one;
  `components/GlyphText.tsx` draws a run of text where chosen letters are glyphs.
- **Segments.** `lib/segments.ts` turns text into one segment per character, either a glyph
  or plain text. `rampGlyphs` and `rampSegments` decide which letters are glyphs as a lesson
  goes from new glyphs only to everything learned so far.
- **Lessons.** `pages/LessonPage.tsx` runs the meet, drill, read and practice tabs from a
  `Lesson` in `content/course.ts`. The drill's order comes from `lib/drill.ts` (opening with
  every new glyph, no repeats back to back, earlier glyphs mixed in as it goes); reading and
  practice use `components/TypingArea.tsx`.
- **Practice modes.** Flashcards and draw run on `lib/deck.ts` (an endless deck where misses
  come back soon). The type tab builds a seeded test from `lib/challenge.ts`, so a challenge
  link can rebuild the exact words; `components/TypingTest.tsx` scores it.
- **Settings and progress.** Every saved value goes through `lib/storage.ts` (which never
  throws) and is keyed with `storageKey()` from `content/site.ts`. Settings use
  `lib/useStored.ts`; lesson progress is `lib/progress.ts`.
- **Page metadata.** `scripts/page-html.mjs` runs after the build and writes one HTML file per
  page from `content/pages.ts`, so search engines and link previews see the right title,
  description and address without running any scripts.
- **Themes.** `lib/theme.ts` holds the palettes; a test checks each meets WCAG AA contrast.
- **Images.** `lib/png.ts` (convert) and `lib/shareCard.ts` (result cards) draw glyphs onto a
  canvas from the same SVG markup.

## Making a site for another alphabet

1. **Glyphs.** Draw one SVG per letter on a 24×24 grid and put them in
   `content/glyphs/` (replace `custom.ts` and `tabler.generated.ts`; keep the shape of
   `GLYPHS`). Give each a short name; screen readers use it instead of the letter. `/dev/glyphs`
   (dev only) shows them all side by side.
2. **Course.** Rewrite `content/course.ts`: sections, the letters each lesson teaches, the
   earlier letters it mixes in (`mix`), look-alikes (`contrast`), anchor words, and easy and
   hard phrases. `content/course.test.ts` checks the rules (phrase length, enough target
   letters, enough phrases for each lesson's reading).
3. **Tricks, words and wording.** Replace `content/tricks.ts`, `content/words.ts` (if the
   language changes), `content/copy.ts` and `content/pages.ts`.
4. **Identity.** Update `content/site.ts`, then the things that can't import it:
   - `index.html` (title, description, link preview tags)
   - `public/` (run the dev server and screenshot `/dev/og` and `/dev/icon` for the preview
     image and icons; update `sitemap.xml`, `robots.txt` and `manifest.webmanifest`)
   - `PROJECT` in `api/feedback.ts`, plus a `project:<name>` label in the feedback repo
   - `THIRD_PARTY_NOTICES.md` for any new assets
5. Run `pnpm test` and `pnpm build`.

**Limits to know about.** Letters are the 26 uppercase ASCII letters (`LETTERS` and `isLetter`
in `content/glyphs/glyphs.ts`); other characters show as plain text. An alphabet with more
symbols (digits, lowercase) needs those two widened, plus the custom letter picker's grid in
`styles.css`. Answers are typed letters, so the app teaches reading, not producing, the
pictures, apart from the self-graded draw mode.
