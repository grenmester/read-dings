# read-dings: design

Date: 2026-11-30
Status: approved

## Intent

**read-dings** is a clean, minimal website (visual reference:
[typings.gg](https://typings.gg/)) that teaches people to **read "dings" at a glance**.
Dings is the classic symbol alphabet in which every letter maps to a picture
(✌ = A, 👌 = B, 👍 = C…). It's a fun novelty: once you can read it, you can send secret
messages to friends. It is also a public portfolio piece and a free public resource,
deployed on Vercel (default `*.vercel.app` domain, no custom domain for now) from a
public GitHub repo.

The guided lessons come first. They are the hardest part to get right, they are what a
new visitor uses first, and the project owner is a beginner who can test them
honestly. The other modes are for people who already know some glyphs. They are never
locked behind the lessons.

## Goals

- A beginner can go from zero to reading short uppercase dings phrases through the
  guided lessons alone.
- Visitors who already know dings, or are coming back, can go straight to any mode.
- Looks consistent on every OS and browser, including phones.
- Clean, quiet, keyboard-first UI in the spirit of typings.gg.
- Ships as a static site. No backend, no accounts, no running costs.

## Non-goals (for now)

- Lowercase glyphs, digits, punctuation (lowercase is planned; see roadmap).
- Other symbol alphabets, advanced settings.
- Automatic checking of drawings (computer vision).
- Accounts, cloud sync, leaderboards.
- Live AI-generated content.

## Anti-goals

- Naming the original font or its owner anywhere in the repo or on the site, shipping
  any third-party font file, or tracing any font's outlines.
- A cluttered, gamified UI. It should feel like typings.gg, not a mobile game.
- Phrases that can be memorized instead of read (one fixed sentence per lesson).

## Constraints and key decisions

### Glyphs

- **Custom SVG glyphs, modern look.** We do not use any font or rely on Unicode
  rendering. Unicode renders inconsistently: colorful emoji on phones, and missing boxes
  for rarer symbols such as 🏱 🕆 🕈.
- **Base set: [Tabler Icons](https://tabler.io/icons) (MIT).** It covers 21 of 26
  uppercase glyphs. The remaining 5 are drawn by hand in Tabler's style (24×24 grid,
  2px stroke, round caps and joins): 👌 OK hand, ✞ shadowed cross, 🕈 Celtic cross,
  ✠ Maltese cross, ☪ star and crescent. The crosses must look clearly different from
  each other.
- Glyphs are stored by ASCII letter, each with a short name (e.g. `A: "victory hand"`).
  No Unicode mapping is stored.
- Tabler's MIT license notice is included in `THIRD_PARTY_NOTICES.md`.

Uppercase mapping:

| Letter | Symbol | Tabler icon | Letter | Symbol | Tabler icon |
|---|---|---|---|---|---|
| A | ✌ victory hand | `hand-two-fingers` | N | ☠ skull | `skull` |
| B | 👌 OK hand | **custom** | O | 🏳 white flag | `flag` |
| C | 👍 thumbs up | `thumb-up` | P | 🏱 pennant | `pennant` |
| D | 👎 thumbs down | `thumb-down` | Q | ✈ airplane | `plane` |
| E | ☜ point left | `hand-finger-left` | R | ☼ sun | `sun` |
| F | ☞ point right | `hand-finger-right` | S | 💧 droplet | `droplet` |
| G | ☝ point up | `hand-finger` | T | ❄ snowflake | `snowflake` |
| H | ☟ point down | `hand-finger-down` | U | 🕆 Latin cross | `cross` |
| I | 🖐 raised hand | `hand-stop` | V | ✞ shadowed cross | **custom** |
| J | ☺ smile | `mood-smile` | W | 🕈 Celtic cross | **custom** |
| K | 😐 neutral face | `mood-empty` | X | ✠ Maltese cross | **custom** |
| L | ☹ frown | `mood-sad` | Y | ✡ six-pointed star | `jewish-star` |
| M | 💣 bomb | `bomb` | Z | ☪ star and crescent | **custom** |

For later: the lowercase set is zodiac signs (a–i ♋–♓), two ampersand ornaments
(j, k), and circles, squares, diamonds and boxes (l–z). Tabler covers the zodiac signs
and most shapes.

### Naming and licensing

- The site is called **read-dings** (lowercase, typings.gg style). The writing system
  is called "dings". The original font is never named, in code, docs, or site copy.
- Code is MIT licensed.

### Stack

- React + TypeScript built with Vite. A static single-page app on Vercel, with an SPA
  rewrite to `index.html`. Client-side routing via React Router.
- Canvas API for drawing mode and PNG export (later phases).
- Progress is stored in `localStorage` (wrapped in try/catch; the site must work without it).
- Vitest for unit tests on the logic (text transforms, word picking, scoring).

Alternatives considered: Next.js (server features this site never uses) and plain
HTML/JS (gets messy once there are several modes).

## Approaches considered (glyph source)

1. **Tabler base plus 5 custom glyphs. Chosen.** Fast, consistent, clearly licensed,
   and its modern look is preferred.
2. Draw all 26 glyphs from scratch. Most control, but slow, and hands and faces risk
   looking rough. Reconsider only if the prototype shows Tabler's style hurts recognition.
3. Extract glyphs from Noto Sans Symbols 2 and Noto Emoji (OFL). Closest to the official
   Unicode shapes, but two families with different styles look mismatched.

## Site structure

### Navigation (top bar, every page)

`read-dings` · **learn** · **flashcards** · **draw** · **type** · **convert**, plus a
light/dark toggle. Modes that don't exist yet are hidden, not shown as disabled.

### Landing page (`/`)

The landing page is the lessons page. Like typings.gg, the tool itself is the home
page, not a marketing page.

```
 read-dings        learn  flashcards  draw  type  convert        ◐

            ☹ ☜ ✌ ☼ ☠   ❄ 🏳   ☼ ☜ ✌ 👎            ← "LEARN TO READ"; hover/tap reveals
            learn to read dings, one glyph at a time

                     [ start lesson 1 → ]            ← "continue lesson 5" for returners

   vowels        ✓ 1 A   ✓ 2 E   · 3 I   · 4 O   · 5 U   · 6 Y   · 7 review
   hands           8 BCD    9 FGH   10 JKL   11 review A–L
   ...
```

- The headline is a short phrase in glyphs that reveals its English on hover or tap.
  It should show the payoff in two seconds.
- One line of intro text, one main button ("start lesson 1", or "continue lesson N"
  when there is saved progress), then the full lesson list grouped by section, with
  checkmarks on completed lessons. Every lesson is open.
- "Continue lesson N" points to the first lesson not yet completed.

### Beginner note on non-lesson modes

Flashcards, draw, type and convert pages show a small dismissible note: "New to
dings? Start with the lessons →". It is hidden once the visitor has completed at least
one lesson or dismissed it (remembered in localStorage).

## Guided lessons

### Course (uppercase)

Each lesson has a **target set**. Only target letters are shown as glyphs; every other
letter, including those from earlier lessons, appears in plain English. Review lessons
use a larger target set. The order follows letter frequency, but glyphs that look alike
are taught together as a family.

| # | Target | Section |
|---|---|---|
| 1–6 | A · E · I · O · U · Y | vowels, one per lesson |
| 7 | A E I O U Y | review: vowels |
| 8 | B C D | hands (👌 👍 👎, next to A ✌) |
| 9 | F G H | pointing hands (with E ☜) |
| 10 | J K L | faces |
| 11 | A–L | review |
| 12 | M N | danger |
| 13 | P Q | pennant and plane |
| 14 | R S T | weather |
| 15 | V W X Z | crosses and stars (with U, Y) |
| 16 | M–Z | review |
| 17 | A–Z | final |

The order is provisional. The owner will adjust it after testing the prototype, so the
course must be defined in a single data file that is easy to edit.

### Lesson flow

> Updated by later feedback rounds; the current flow (meet · drill · read · practice tabs,
> per-lesson drill lengths and phrase counts) is in `2026-12-01-feedback-round-4-design.md`.

> Updated by `2026-11-30-lesson-feedback-design.md`: one-glyph lessons skip the drill,
> the read step blocks wrong keys, and phrases go from easy to hard.

1. **Meet.** Each new glyph is shown large, with its letter, name and memory trick.
   In family lessons, the related glyph learned earlier is shown alongside for contrast
   (e.g. E ☜ next to F ☞ G ☝ H ☟). The lesson's anchor words are shown at the bottom as
   examples (target letters as glyphs). Review lessons skip the individual glyphs
   and show only a recap grid of their target set.
2. **Drill.** A glyph appears; type its letter (case-insensitive). The pool is the
   target set, plus glyphs from earlier lessons mixed in at a lower rate. Instant
   right/wrong feedback; on a miss, show the answer, stay on the glyph until the
   right letter is typed, and re-queue the glyph.
   About 15–20 prompts.
3. **Read.** Phrases from the lesson's hand-written phrase bank, chosen at random
   (about 5 per run), always starting with one anchor-word line. Target letters are
   glyphs; everything else is English, displayed in uppercase. The learner types the
   phrase in English, with per-character feedback in the typings.gg style.
4. **Done.** Accuracy per glyph, and the glyphs missed most. The lesson is marked
   complete. Buttons: "practice this lesson" and "next lesson".

A lesson counts as complete when all its steps are finished. There is no pass mark.

### Per-lesson practice (typing test)

A typings.gg-style stream of random words, generated in the browser from an English
word list. Words containing the lesson's target letters are weighted heavily, so
targets appear often. Target letters are glyphs. Shows live per-character coloring,
WPM and accuracy at the end, and a "restart" button. Repeatable indefinitely, so there
is nothing to memorize.

### Content

- **Memory tricks:** one per glyph (first draft below; the owner will refine).
- **Anchor words** per lesson (3–6): words made mostly of the target letters
  (e.g. lesson 8: BAD, CAB, DAD; lesson 14: TRUST, STREETS). Their own field in the
  course data. Used on the meet screen and as the first read item.
- **Phrase bank:** 15–30 hand-written phrases per lesson, dense in the target letters.
  Written ahead of time and stored in data files; the owner reviews them.
- **Word list:** an English word list with a clear open license, credited in
  third-party notices. The builder picks a suitable source.

First-draft memory tricks:

| Glyph | Trick |
|---|---|
| A ✌ | The two fingers form an upside-down A |
| B C D 👌 👍 👎 | Bravo, Cool, Dud |
| E F G H ☜ ☞ ☝ ☟ | Earlier (left), Forward (right), Gaze up, Hang down |
| I 🖐 | Raise your hand: "I!" |
| J K L ☺ 😐 ☹ | Joy, Kinda, Lousy: happy to sad, like J K L on the keyboard |
| M 💣 | Mayhem |
| N ☠ | No pulse |
| O 🏳 | "Oh well," I give up |
| P 🏱 | Pennant |
| Q ✈ | Quick trip |
| R S T ☼ 💧 ❄ | Rays, Splash, Tundra: the weather gets colder |
| U V W X 🕆 ✞ 🕈 ✠ | Crosses get fancier: plain, shadowed, Wheel (Celtic), X-shaped Maltese |
| Y ✡ | Why so many points? |
| Z ☪ | Moon, night, Zzz |

## Other modes (after the lessons; open to everyone)

- **Flashcards:** a glyph is shown; type the letter. Cards are drawn from the whole
  uppercase set (later with a lesson/letter filter). Misses come back sooner.
- **Draw:** a letter is shown; draw its glyph on a canvas with mouse, touch or stylus.
  Press **Reveal** to see the real glyph next to your drawing, then mark
  "got it" / "missed it". No automatic checking.
- **Type:** a free typing test on dings text. Settings: which letters appear as glyphs
  (default: all uppercase) and whether to reveal English as you type.
- **Convert:** type text and see it rendered in glyphs; **copy image** to the clipboard
  or **download PNG**. Rendered from the same SVG glyphs, so it looks identical
  everywhere. Letters without glyphs yet (lowercase, digits) are uppercased or passed
  through as plain text.

## Visual style

- Typings.gg-inspired: lots of empty space, a centered single column, a monospace or
  near-monospace text font, a muted palette with one accent color, and subtle
  right/wrong coloring. Dark and light themes.
- Keyboard-first: everything in lessons and practice can be done without a mouse
  (Enter to continue, Tab to restart, Esc to exit).
- Works at phone width; typing modes work with the on-screen keyboard.

## Phases

1. **Prototype: lessons.** Glyph set (Tabler plus 5 custom), the 17 uppercase lessons
   with the meet / drill / read / done steps, per-lesson practice, the landing page,
   localStorage progress, Vercel deploy. **Validates:** do the lessons actually teach a
   beginner (the owner) to read uppercase dings? Are the order, tricks and glyph style
   working?
2. **Practice modes:** flashcards, draw + reveal, free typing test, converter (PNG),
   beginner note.
3. **Lowercase and depth:** lowercase lessons (shapes and zodiac signs), digits and
   punctuation, spaced repetition across modes, shareable decode links for the
   converter, settings.
4. **Later:** other symbol alphabets, advanced settings, automatic drawing checks.

The live feature tracker is the checklist in `README.md`.

## Left to the builder

- Component and file structure; routing details; state management (plain React state
  and context are expected to be enough).
- Exact drill and run lengths, re-queue rules, and weighting numbers.
- Which word-list source to use (it must have a clear open license).
- Exact palette and font (in the spirit of typings.gg).
- How the 5 custom glyphs are drawn, provided they match Tabler's stroke style.
- Connecting Vercel: the owner links the GitHub repo to Vercel (needs their account);
  the repo just includes the SPA rewrite config.

## Working conventions

Conventional Commits, scoped commits (not one per tiny edit, not giant dumps). Details
are in `CLAUDE.md`.
