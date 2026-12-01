# Feedback round 5: design

Date: 2026-12-01
Status: approved (the sharing proposal was approved as written; the site address is
`read-dings.vercel.app`)

## Fixes and polish

- "reset all progress" moves to the home page. It appears once a lesson is done and asks for
  confirmation inline. The meet step keeps "mark lesson complete / not complete".
- With no lessons done, flashcards, draw and type hide "learned" and use all A–Z.
- Clickable text in pages (letter sets, steps, settings, text and secondary buttons, the
  lesson sidebar, the theme name) shifts to the accent color and underlines on hover.
- Draw's reveal (button and Space) waits until something is drawn. Clearing resets that.
- The custom letter picker uses wider cards on desktop and 7 columns on phones.
- The theme ◐ icon flips between light and dark; the theme name opens the full list.
- On phones (≤ 640px), the nav sits behind a ☰ menu button. It closes after picking a page.
- The home headline's English and glyph versions share one grid cell, so hovering never
  changes its size.
- Convert's background is the site theme (the default) or transparent. White and black are
  covered by picking a theme such as paper or ink. The preview follows theme changes.

## Sharing type results

- **Tests.** The type tab runs a timed test (15, 30 or 60 seconds; 30 by default) or a word
  count (10, 25 or 50). Every test comes from a seed, so it can be rebuilt word for word.
  Timed tests get two words per second and end when time runs out, scoring what was typed.
- **Challenge links.** `/type?c=<code>` holds the mode, length, letters (a 26-bit mask),
  seed, and the sharer's wpm and accuracy, e.g. `t30.4h2.21i3v9.42.97`.
  - Opening one shows "challenge · 30s · all A–Z · beat 42 wpm at 97% · leave challenge".
  - The test settings are fixed to the challenge, and Tab retries the same words.
  - Results compare the two scores ("you win!", "a tie", "so close, tab to retry").
  - A malformed code falls back to a normal test.
- **Result card.** A 1200×630 PNG in the site theme. It shows:
  - the brand and the test label
  - wpm (large) and accuracy
  - the test's opening words as they looked, with letters in the set as glyphs, so a viewer
    can tell at a glance whether all letters or only some were glyphs
  - "knows N of 26 glyphs" when lessons are done
  - "can you beat it? read-dings.vercel.app"
- **Actions under the results:**
  - **share** (Web Share, with the image when the device supports it)
  - **copy link** (a message with the score and the challenge link)
  - **save image**
- Link preview tags (Open Graph) give shared links a title and description.

## Left for later

- A public leaderboard (needs a server).
- A preview image for shared links (needs an image per result, or a server).
- Timed tests show every word at once; a scrolling three-line view like typings.gg would read
  better for 60-second tests.
