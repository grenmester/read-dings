# read-dings

**Learn to read dings, the picture alphabet from the classic symbol fonts, at a glance.**

Type a letter in one of those old symbol fonts and you get a little picture instead.
read-dings teaches you to read that alphabet fluently, then lets you race your friends
on it and send messages only other readers can decode.

**Try it: [read-dings.vercel.app](https://read-dings.vercel.app)**. It's free, needs no
sign-up, and your progress stays in your browser.

[![read-dings: "learn to read" written in dings glyphs](public/og.png)](https://read-dings.vercel.app)

## What you can do

- **Learn**: 17 short lessons that introduce a few glyphs at a time, each with a memory
  trick. Meet the glyphs, drill them, then read real phrases as earlier glyphs gradually
  join in, and finish with a practice round.
- **Flashcards**: see a glyph, type its letter. Misses come back until you know them.
- **Draw**: draw the glyph for a letter from memory, then reveal it and mark yourself.
- **Type**: a typing test written in dings, timed or by word count. Share a link and your
  friends get the exact same words, with your score to beat.
- **Convert**: turn a message into a dings image to download or paste into a chat.

Flashcards, draw and type can use every letter, just the ones you've learned, or a
custom set. There are ten color themes, and everything works with a keyboard, a mouse
or a phone.

## How the lessons work

The course teaches small sets with memory tricks, then lots of varied reading rather
than rote repetition.

- Glyphs come in small families (vowels, hands and faces, symbols), with look-alikes
  shown side by side.
- Drills open with every new glyph, never show the same glyph twice in a row, and mix
  older glyphs in as they go.
- Reading starts with phrases where context gives the glyph away, then moves to phrases
  where you have to actually know it (is it BAD or BED?).
- A score at the end of each reading suggests a practice round when it's worth one.

## Feedback

Found a bug, a confusing lesson, or have an idea? Use the
[feedback form](https://read-dings.vercel.app/feedback) on the site.

## Run it locally

The site is a static React app (React, TypeScript, Vite, React Router) with one small
Vercel Function for the feedback form. It uses [pnpm](https://pnpm.io/).

```sh
pnpm install
pnpm dev        # http://localhost:5173
pnpm test       # unit, component and accessibility tests
pnpm build      # type check + production build
```

Everything specific to this alphabet (the glyphs, lessons, memory tricks, word list, site
name and wording) lives in `src/content/`; `pnpm test` checks that edits still follow the
content rules.

How the code is organized, and how to adapt it for another picture alphabet, is in
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). What's been built so far and what's next is in
[`docs/ROADMAP.md`](docs/ROADMAP.md).

## Credits

- Glyphs and icons are based on [Tabler Icons](https://tabler.io/icons) (MIT), with
  custom glyphs drawn in the same style. See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

Made by Jacky Lee ([@grenmester](https://github.com/grenmester)).

## License

[MIT](LICENSE)
