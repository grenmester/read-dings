// Words on the page that are about this particular alphabet. Everything else in the UI is
// generic ("glyph", "letter"), so a site for another alphabet rewrites this file.

export const COPY = {
  landing: {
    /** The home page title; it turns into glyphs on hover. */
    title: 'learn to read dings',
    lede:
      'dings is the picture alphabet from the classic symbol fonts on old computers: type a letter and you get a ' +
      'little picture instead. read-dings teaches you to read it at a glance, then lets you race friends and send ' +
      'secret messages.',
    alphabetLabel: 'the dings alphabet',
    /** One card per mode on the home page. */
    modes: [
      { to: '/learn', name: 'learn', blurb: '17 short lessons with memory tricks, a few glyphs at a time' },
      { to: '/flashcards', name: 'flashcards', blurb: 'see a glyph, type its letter' },
      { to: '/draw', name: 'draw', blurb: 'draw a glyph from memory, then check it' },
      { to: '/type', name: 'type', blurb: 'a typing test in dings; challenge friends to beat your score' },
      { to: '/convert', name: 'convert', blurb: 'turn a message into a dings image to send' },
    ],
  },
  /** The line under each page's title. */
  intros: {
    learn: '17 short lessons, a few glyphs at a time',
    flashcards: 'see a glyph, type its letter',
    draw: 'draw the glyph for each letter from memory',
    type: 'a typing test written in dings',
    convert: 'turn a message into dings',
  },
  /** The beginner note on the practice modes. */
  newcomer: 'New to dings?',
  /** Share text: "<shareBrag> 42 wpm with 97% accuracy (30s · all A–Z). Can you beat it?" */
  shareBrag: 'I read dings at',
  /** File name for converted images. */
  imageFile: 'dings.png',
  /** Browser tab titles for pages whose name mentions the alphabet. */
  pageTitles: {
    convert: 'convert text to dings',
  },
} as const
