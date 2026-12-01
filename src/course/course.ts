import { LETTERS, type Letter } from '../glyphs/glyphs'
import type { DrillPlan } from '../lib/drill'
import type { Lesson } from './types'

const range = (from: Letter, to: Letter): Letter[] => LETTERS.slice(LETTERS.indexOf(from), LETTERS.indexOf(to) + 1)

/**
 * The uppercase course. Order, anchor words and phrases are first drafts meant to be tuned.
 * Rules (checked by course.test.ts): A-Z and single spaces only, 8-40 chars per phrase,
 * at least 2 target letters per phrase (3 for review lessons).
 * Easy phrases: context gives each glyph away (only one letter makes a real word, like ANGEL).
 * Hard phrases: another letter would also make a real word (AND/END, BAD/BED), so you must
 * know the glyph. Review lessons have only hard phrases.
 */
export const COURSE: Lesson[] = [
  {
    id: 1, section: 'vowels', title: 'A', targets: ['A'], contrast: [], review: false,
    mix: [], reads: 2,
    anchorWords: ['BANANA', 'AWAY', 'PASTA', 'SALAD'],
    phrases: {
      easy: [
        'BANANA SALAD', 'PANDA AND KOALA', 'VANILLA PANCAKES', 'PAJAMA PARTY', 'ALPHABET SOUP',
        'CAMERA AND DRAMA', 'AN ALARM CLOCK', 'ANIMAL PLANET', 'A ZEBRA AND A LLAMA', 'BALANCE AND CALM',
      ],
      hard: [
        'A CAT SAT ON A MAT', 'THE MAN HAS A HAT', 'DAD RAN AND RAN', 'A BAD BAT', 'PAT THE FAT CAT',
        'A TAN HAT IN A BAG', 'HAND ME THE PAN', 'THE LAD SAT BACK', 'A BAG OF HAM',
      ],
    },
  },
  {
    id: 2, section: 'vowels', title: 'E', targets: ['E'], contrast: [], review: false,
    mix: ['A'], reads: 3,
    anchorWords: ['EYE', 'TREE', 'SLEEP', 'CHEESE'],
    phrases: {
      easy: [
        'GREEN CHEESE', 'SEVEN SLEEPY SHEEP', 'ELEVEN ELEPHANTS', 'THE QUEEN IS HERE', 'PEPPER AND CHEESE',
        'A COOL BREEZE', 'KEEP THE KETTLE', 'BETTER THAN EVER', 'WELCOME HOME', 'FREEZE THE BEEF',
      ],
      hard: [
        'TEN MEN IN BED', 'LET THE PET REST', 'THE END IS SET', 'A RED PEN', 'BET ON THE HEN',
        'GET THE WET NET', 'THE LEG IS BENT', 'SEND THE TEN PENS', 'BEG FOR A BED', 'THE MEN MET AGAIN',
      ],
    },
  },
  {
    id: 3, section: 'vowels', title: 'I', targets: ['I'], contrast: [], review: false,
    mix: ['A', 'E'], reads: 3,
    anchorWords: ['IDEA', 'MILK', 'PIZZA', 'MINI'],
    phrases: {
      easy: [
        'PIZZA PICNIC', 'SPIDER IN THE KITCHEN', 'VISIT THE CIRCUS', 'THE TIGER IS HIDING',
        'A CHICKEN BISCUIT', 'IMAGINE A GIRAFFE', 'MIRROR MIRROR', 'IT IS RAINING', 'SIX LITTLE KITTENS',
        'AN IGLOO IN WINTER',
      ],
      hard: [
        'HIT THE BIG PIN', 'SIT ON THE LID', 'DIG A BIG PIT', 'TIP THE TIN', 'HE DID WIN', 'SIP IT AND GRIN',
        'FIX THE BIG RIM', 'MIX IT IN A TIN', 'THE KID HID IT', 'PICK THE BIG TIP',
      ],
    },
  },
  {
    id: 4, section: 'vowels', title: 'O', targets: ['O'], contrast: [], review: false,
    mix: ['A', 'E', 'I'], reads: 3,
    anchorWords: ['ZOO', 'BOOK', 'FOOD', 'SOON'],
    phrases: {
      easy: [
        'GOOD MORNING', 'GO TO SCHOOL TOMORROW', 'AN OCTOPUS AND A ROBOT', 'CHOCOLATE COOKIES',
        'POTATO AND TOMATO', 'LOOK AT THE MOON', 'THE DOCTOR IS IN', 'BOOKS AND BALLOONS', 'COOK SOME FOOD',
        'THE ZOO IS OPEN',
      ],
      hard: [
        'A HOT POT', 'THE DOG GOT A LOG', 'NOT A LOT', 'MOP THE TOP', 'THE SON WON', 'A FOX ON A COT',
        'HOP ON TOP', 'GOT A TON OF POTS', 'THE COT IS NOT HOT', 'DOGS ON LOGS',
      ],
    },
  },
  {
    id: 5, section: 'vowels', title: 'U', targets: ['U'], contrast: [], review: false,
    mix: ['A', 'E', 'I', 'O'], reads: 4,
    anchorWords: ['FUN', 'SUN', 'BUS', 'JUMP'],
    phrases: {
      easy: [
        'MUSIC IN THE JUNGLE', 'AN UMBRELLA AND A PUZZLE', 'PURPLE TURTLE', 'PUMPKIN CUPCAKES', 'HUNGRY BUNNY',
        'A UNICORN IN THE JUNGLE', 'SUGAR AND YOGURT', 'FUNNY PUZZLES',
      ],
      hard: [
        'A BUG IN A CUP', 'RUN TO THE HUT', 'CUT THE NUT', 'FUN IN THE SUN', 'MUD ON THE RUG', 'HUM A TUNE',
        'RUB THE TUB', 'THE PUP DUG A HOLE', 'A BUD IN A MUG', 'BUT NOT THE BUS',
      ],
    },
  },
  {
    id: 6, section: 'vowels', title: 'Y', targets: ['Y'], contrast: [], review: false,
    mix: ['A', 'E', 'I', 'O', 'U'], reads: 4,
    anchorWords: ['YES', 'YOU', 'DAY', 'YEAR'],
    phrases: {
      easy: [
        'HAPPY BIRTHDAY', 'YELLOW CRAYONS', 'HAPPY HOLIDAYS', 'YESTERDAY WAS SUNNY', 'A MYSTERY JOURNEY',
        'EVERYBODY IS HAPPY', 'YOUNG AND HAPPY', 'MYSTERY OF THE PYRAMID',
      ],
      hard: [
        'SAY YES TODAY', 'THE BOY MAY PLAY', 'STAY ALL DAY', 'PAY FOR THE TOY', 'TRY IT ANYWAY',
        'A KEY FOR MY TOY', 'WHY SO SHY', 'THEY LAY IN THE HAY', 'FLY AWAY TODAY',
      ],
    },
  },
  {
    id: 7, section: 'vowels', title: 'review: vowels', targets: ['A', 'E', 'I', 'O', 'U', 'Y'], contrast: [],
    review: true,
    mix: [], reads: 6,
    anchorWords: ['YOU', 'IDEA', 'QUEUE', 'EASY'],
    phrases: {
      easy: [],
      hard: [
        'A CAT ON A COT', 'A BAD BED', 'TEN MEN IN A TIN HUT', 'THE PIN IS IN THE PAN', 'PUT THE POT ON TOP',
        'THE BUG IN THE BAG', 'DAD DID IT', 'SIT ON THE SET', 'A FUN FAN', 'THE SUN AND THE SON',
        'WE RAN AND RAN', 'BIG MEN BEG', 'LOTS OF LIDS', 'TAP ON THE TOP', 'MAY I SAY YES',
        'THE BOY HAD A TOY', 'THE NUT IS NOT IN THE NET',
      ],
    },
  },
  {
    id: 8, section: 'hands and faces', title: 'hands', targets: ['B', 'C', 'D'], contrast: ['A'], review: false,
    mix: ['A'], reads: 5,
    anchorWords: ['BAD', 'CAB', 'DAD', 'BED', 'CODE'],
    phrases: {
      easy: [
        'CHOCOLATE CAKE', 'A BICYCLE BELL', 'THE DOCTOR DECIDED', 'COCONUT CUPCAKES', 'BIRTHDAY BALLOONS',
        'CUDDLY BUDDY', 'READ THE DICTIONARY', 'CABBAGE AND BROCCOLI', 'DOUBLE CHEESEBURGER',
      ],
      hard: [
        'A BAD CAB', 'THE DOG ATE A BUG', 'CAN DAD DIG', 'A BIG CAT IN BED', 'COD FOR DAD', 'A DOT ON THE COT',
        'DIP THE BUN', 'BAN THE BAD BAT', 'THE CUB DID IT',
      ],
    },
  },
  {
    id: 9, section: 'hands and faces', title: 'pointing', targets: ['F', 'G', 'H'], contrast: ['E'], review: false,
    mix: range('A', 'E'), reads: 6,
    anchorWords: ['FIGHT', 'HUG', 'FISH', 'HIGH'],
    phrases: {
      easy: [
        'A GHOST IN THE FRIDGE', 'A GIRAFFE AND A FLAMINGO', 'HUNGRY FOR HAMBURGERS', 'FAST ON THE HIGHWAY',
        'FINGERS AND THUMBS', 'FRIGHTENED FISH', 'GOLDFISH IN A GLASS', 'HAPPY HEDGEHOG',
      ],
      hard: [
        'A HOG IN THE FOG', 'HUG THE FAT DOG', 'GOT A HOT FIG', 'HE GOT A FIG', 'FUN FOR HIM',
        'HAS IT GOT GAS', 'THE HUT HAD A FAN', 'FOG ON THE HILL', 'GET HER A HAT',
      ],
    },
  },
  {
    id: 10, section: 'hands and faces', title: 'faces', targets: ['J', 'K', 'L'], contrast: [], review: false,
    mix: range('A', 'I'), reads: 6,
    anchorWords: ['JOKE', 'LAKE', 'JELLY', 'LUCK'],
    phrases: {
      easy: [
        'A KANGAROO IN THE JUNGLE', 'LEMON JELLY', 'A KOALA AND A LLAMA', 'LOLLIPOPS AND LEMONADE',
        'A JACKET AND JEANS', 'JUGGLING JELLYBEANS', 'KITCHEN TABLE', 'A JIGSAW PUZZLE',
      ],
      hard: [
        'JOG BY THE LAKE', 'A KID ON A LOG', 'JAM IN A JAR', 'LET THE JET LAND', 'LOCK THE JEEP',
        'KEEP IT LIGHT', 'JUST A LITTLE', 'TAKE A JOKE',
      ],
    },
  },
  {
    id: 11, section: 'hands and faces', title: 'review: A–L', targets: range('A', 'L'), contrast: [], review: true,
    mix: [], reads: 8,
    anchorWords: ['BAKED', 'FACE', 'CHILD', 'JIGSAW'],
    phrases: {
      easy: [],
      hard: [
        'DAD HAD A BAD CAB', 'A BIG FIG', 'HIDE THE BIG LID', 'FEED THE BIG DOG', 'BAKE A CAKE', 'LICK A LEAF',
        'THE KID HID', 'GLAD I HELD IT', 'A BAG IN THE BED', 'HEAD TO THE LAKE', 'FIND THE KID',
        'DIG A BIG HOLE', 'A BELL ON A BALL', 'LIKE A BIKE', 'CHECK THE DECK', 'BLACK AND BLUE',
      ],
    },
  },
  {
    id: 12, section: 'symbols', title: 'danger', targets: ['M', 'N'], contrast: [], review: false,
    mix: ['O'], reads: 5,
    anchorWords: ['MOON', 'MAN', 'NAME', 'MOM'],
    phrases: {
      easy: [
        'A MONKEY ON A MOUNTAIN', 'NINE NOODLES', 'MEET ME AT THE MUSEUM', 'GOOD MANNERS', 'LEMON AND MINT',
        'JUST A MOMENT', 'MAGIC NUMBERS', 'MIDNIGHT SNACK',
      ],
      hard: [
        'MEET ME AT NOON', 'NOT MINE', 'NAP ON A MAT', 'NICE MICE', 'NINE MEN', 'MAKE A NAME', 'MOW IT NOW',
        'MORE MONEY NOW',
      ],
    },
  },
  {
    id: 13, section: 'symbols', title: 'pennant and plane', targets: ['P', 'Q'], contrast: [], review: false,
    mix: range('M', 'O'), reads: 5,
    anchorWords: ['QUIZ', 'PUPPY', 'QUEEN', 'POP'],
    phrases: {
      easy: [
        'PIZZA PARTY', 'QUICK QUIZ', 'PEACE AND QUIET', 'A PAPER AIRPLANE', 'SQUEEZE A PEACH',
        'PURPLE PENGUIN', 'A QUEEN AND A PRINCE', 'PICNIC IN THE PARK',
      ],
      hard: [
        'A PIG IN A PEN', 'PUT THE POT UP', 'PACK A PEAR', 'QUIT THE POOL', 'PAT THE PUP', 'A PEN AND A PIN',
        'PART OF THE PACK', 'QUILT ON A PEG',
      ],
    },
  },
  {
    id: 14, section: 'symbols', title: 'weather', targets: ['R', 'S', 'T'], contrast: [], review: false,
    mix: [...range('M', 'Q'), 'U'], reads: 6,
    anchorWords: ['TRUST', 'STREETS', 'STAR', 'REST'],
    phrases: {
      easy: [
        'STRAWBERRY DESSERT', 'SISTERS ON SATURDAY', 'THIRSTY TOURISTS', 'SUNRISE AT THE RESTAURANT',
        'STREETS AND STATIONS', 'A STORMY SATURDAY', 'TRAVEL TO TORONTO', 'FIRST AND THIRD',
      ],
      hard: [
        'THE RAT SAT', 'TEA BY THE SEA', 'RING AND SING', 'TEST AND REST', 'SET SAIL', 'A TOAD ON THE ROAD',
        'RUN IN THE SUN', 'A SOCK ON A ROCK', 'SIP IT SLOWLY',
      ],
    },
  },
  {
    id: 15, section: 'symbols', title: 'crosses and stars', targets: ['V', 'W', 'X', 'Z'], contrast: ['U', 'Y'],
    review: false,
    mix: [...range('M', 'U'), 'Y'], reads: 7,
    anchorWords: ['WAX', 'VIEW', 'ZIGZAG', 'FOX'],
    phrases: {
      easy: [
        'A WIZARD AND A ZEBRA', 'VIOLIN AND SAXOPHONE', 'A VOLCANO VIEW', 'WINDOW BOX', 'EXTRA VIDEO',
        'VACUUM THE WINDOW', 'SNOWY WINTER', 'THE ZOO WAS AMAZING',
      ],
      hard: [
        'WAX THE VAN', 'SIX WET FOXES', 'ZIP IT AND WIN', 'SAVE THE VASE', 'A VET IN A VAN', 'MIX THE WAX',
        'VOTE NOW', 'A WIG IN A BOX', 'ZAP THE WASP',
      ],
    },
  },
  {
    id: 16, section: 'symbols', title: 'review: M–Z', targets: range('M', 'Z'), contrast: [], review: true,
    mix: [], reads: 8,
    anchorWords: ['STORM', 'WINTER', 'QUEST', 'ZONE'],
    phrases: {
      easy: [],
      hard: [
        'THE SUN AND THE SON', 'NOT A NUT', 'PUT THE POT ON TOP', 'SOW THE ROWS', 'TIP THE TOP',
        'RUN TO THE SUN', 'MOP UP THE MUD', 'NOW OR NEVER', 'PUT ON YOUR SOCKS', 'SET THE NETS', 'TWO TOYS',
        'RUST ON A POST', 'SWAP THE MAPS', 'WIN THE TOSS', 'SIT ON THE MAT', 'ZOOM TO THE MOON',
      ],
    },
  },
  {
    id: 17, section: 'final', title: 'everything', targets: [...LETTERS], contrast: [], review: true,
    mix: [], reads: 10,
    anchorWords: ['QUICK', 'JUMP', 'LAZY', 'BROWN', 'FOX'],
    phrases: {
      easy: [],
      hard: [
        'THE QUICK BROWN FOX', 'JUMPS OVER THE LAZY DOG', 'PACK MY BOX WITH FIVE JUGS',
        'SPHINX OF BLACK QUARTZ', 'JUDGE MY VOW', 'THE FIVE BOXING WIZARDS', 'A BAD BED AND A BIG BAG',
        'THE MAN MET TEN MEN', 'PUT THE HAT ON THE HUT', 'SEND SECRET MESSAGES', 'YOU CAN READ THIS NOW',
        'A CAT ON A COT', 'SIT AND SET THE TEA', 'THE DOG DUG A LOG', 'WELL DONE YOU DID IT',
      ],
    },
  },
]

export function getLesson(id: number): Lesson | undefined {
  return COURSE.find((l) => l.id === id)
}

/** Letters taught in lessons before this one, excluding this lesson's own targets. */
export function priorLetters(id: number): Letter[] {
  const own = new Set(getLesson(id)?.targets ?? [])
  const seen = new Set<Letter>()
  for (const lesson of COURSE) {
    if (lesson.id >= id) break
    for (const l of lesson.targets) if (!own.has(l)) seen.add(l)
  }
  return [...seen]
}

/** Parses a lesson id from the URL; anything that isn't a known lesson id is undefined. */
export function lessonFromParam(param: string | undefined): Lesson | undefined {
  return param && /^\d+$/.test(param) ? getLesson(Number(param)) : undefined
}

/** A drill only helps when there's more than one glyph to tell apart. */
export function hasDrill(lesson: Lesson): boolean {
  return lesson.targets.length > 1 || lesson.mix.length > 0
}

/** The first non-review lesson that teaches each letter. */
function introducedIn(letter: Letter): number {
  return COURSE.find((l) => !l.review && l.targets.includes(letter))?.id ?? 0
}

const newestFirst = (a: Letter, b: Letter) => introducedIn(b) - introducedIn(a) || a.localeCompare(b)

/** The earlier glyphs this lesson mixes in, most recently learned first. */
export function mixByRecency(lesson: Lesson): Letter[] {
  return [...lesson.mix].sort(newestFirst)
}

/** Review lessons drill their targets newest-learned first; other lessons keep their order. */
export function targetsByRecency(lesson: Lesson): Letter[] {
  return lesson.review ? [...lesson.targets].sort(newestFirst) : lesson.targets
}

const PROMPTS_PER_NEW = 3
const PROMPTS_PER_REVIEW = 2
const MAX_DRILL = 39

/** 3 prompts per new glyph plus 1 per earlier glyph; reviews get 2 per glyph, up to 39. */
export function drillLength(lesson: Lesson): number {
  return lesson.review
    ? Math.min(PROMPTS_PER_REVIEW * lesson.targets.length, MAX_DRILL)
    : PROMPTS_PER_NEW * lesson.targets.length + lesson.mix.length
}

export function drillPlan(lesson: Lesson): DrillPlan {
  return {
    targets: targetsByRecency(lesson),
    prior: lesson.review ? [] : mixByRecency(lesson),
    contrast: lesson.contrast,
    review: lesson.review,
    length: drillLength(lesson),
  }
}

/** This lesson's targets followed by the glyphs it mixes in, newest first. */
export function glyphsInPlay(lesson: Lesson): Letter[] {
  return [...lesson.targets, ...mixByRecency(lesson)]
}
