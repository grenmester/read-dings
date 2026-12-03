import { COURSE } from './course'
import { SITE } from './site'

/**
 * Each page's title and description, for browser tabs, search results and link previews. These
 * use the words people search for, which can differ from the wording on the pages themselves.
 */
export interface PageMeta {
  /** The page's main address; a lesson's practice link counts as the lesson. */
  path: string
  title: string
  description: string
}

const page = (path: string, name: string, description: string): PageMeta => ({
  path,
  title: `${name} · ${SITE.name}`,
  description,
})

const HOME = page(
  '/',
  'Learn to read Wingdings',
  'Learn to read Wingdings-style symbols at a glance: short lessons, flashcards and a typing test to challenge friends. Free, no sign-up.',
)

const MODES = [
  HOME,
  page('/learn', 'Wingdings lessons', `${COURSE.length} short lessons that teach you the Wingdings alphabet a few symbols at a time, with a memory trick for each letter.`),
  page('/flashcards', 'Wingdings flashcards', 'See a Wingdings-style symbol, type its letter. Misses come back until you know all 26.'),
  page('/draw', 'Draw Wingdings from memory', 'Practice the Wingdings alphabet by drawing the symbol for each letter, then checking yourself.'),
  page('/type', 'Wingdings typing test', 'A typing test written in Wingdings-style symbols. Get your speed, then send friends a link to beat your score.'),
  page('/convert', 'Text to Wingdings image', 'Turn a message into Wingdings-style symbols and download or copy it as an image.'),
]

const LESSONS = COURSE.map((l) =>
  page(
    `/learn/${l.id}`,
    `Wingdings lesson ${l.id}: ${l.title}`,
    l.review
      ? `Lesson ${l.id}: review ${l.targets.length} Wingdings-style symbols with a drill and real phrases.`
      : `Lesson ${l.id}: learn the Wingdings-style symbols for ${l.targets.join(', ')} with memory tricks, a drill and real phrases.`,
  ),
)

const FEEDBACK = page('/feedback', 'Feedback', `Report a bug or suggest a feature for ${SITE.name}.`)

const BY_PATH = new Map([...MODES, ...LESSONS, FEEDBACK].map((m) => [m.path, m]))

/** Pages search engines should list; the sitemap matches this. */
export const PAGES = [...MODES, ...LESSONS].map((m) => m.path)

/** Every address that gets its own HTML file in the build. */
export const ROUTES = [...BY_PATH.keys(), ...LESSONS.map((m) => `${m.path}/practice`)]

export function pageMeta(pathname: string): PageMeta {
  return BY_PATH.get(pathname.replace(/\/practice$/, '')) ?? HOME
}
