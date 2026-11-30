import { LETTERS, type Letter } from '../glyphs/glyphs'
import type { Lesson } from './types'

const range = (from: Letter, to: Letter): Letter[] => LETTERS.slice(LETTERS.indexOf(from), LETTERS.indexOf(to) + 1)

/**
 * The uppercase course. Order, anchor words and phrases are first drafts meant to be tuned.
 * Rules (checked by course.test.ts): A-Z and single spaces only, 8-40 chars per phrase,
 * at least 2 target letters per phrase (3 for review lessons).
 */
export const COURSE: Lesson[] = [
  {
    id: 1, section: 'vowels', title: 'A', targets: ['A'], contrast: [], review: false,
    anchorWords: ['BANANA', 'AWAY', 'PASTA', 'SALAD'],
    phrases: [
      'A CAT AND A HAT', 'PASS THE SALAD', 'BANANA BREAD', 'MAKE A PLAN', 'THAT WAS A GREAT DAY',
      'WAIT FOR ME AT THE GATE', 'A BAG OF APPLES', 'CALL ME AFTER CLASS', 'HAVE A NICE DAY',
      'DAD MADE PANCAKES', 'THE MAP IS IN THE CAR', 'PLANT A TREE TODAY', 'READ A BOOK AT NIGHT',
      'THE CAT SAT ON A MAT', 'PARK THE VAN BACK HERE', 'PIZZA AND PASTA', 'STAY CALM AND SMILE',
      'A LAMP ON A TABLE',
    ],
  },
  {
    id: 2, section: 'vowels', title: 'E', targets: ['E'], contrast: [], review: false,
    anchorWords: ['EYE', 'TREE', 'SLEEP', 'CHEESE'],
    phrases: [
      'SEE YOU LATER', 'THE TREE IS GREEN', 'KEEP THE CHANGE', 'SLEEP WELL TONIGHT', 'EVERY DAY IS NEW',
      'MEET ME HERE', 'FREE CHEESE', 'THE BEE IS BUSY', 'PLEASE BE GENTLE', 'SEVEN SWEET PEACHES',
      'SHE LEFT EARLY', 'WE NEED MORE TIME', 'THREE GREEN PENS', 'KEEP YOUR HEAD UP', 'HELLO THERE',
      'ENJOY THE WEEKEND', 'THE END IS NEAR', 'BETTER LATE THAN NEVER',
    ],
  },
  {
    id: 3, section: 'vowels', title: 'I', targets: ['I'], contrast: [], review: false,
    anchorWords: ['IDEA', 'MILK', 'PIZZA', 'MINI'],
    phrases: [
      'THIS IS IT', 'I LIKE MILK', 'SIT IN THE KITCHEN', 'IT IS RAINING', 'BIG FISH SWIM',
      'PICK A PINK SHIRT', 'TIME FLIES', 'I MISS MY SISTER', 'SIX LITTLE KITTENS', 'SPIN IT AGAIN',
      'LIGHT THE FIRE', 'HIT THE LIGHTS', 'SING IT WITH ME', 'WIN THE PRIZE', 'THINK BIG',
      'DRINK IT SLOWLY', 'A KIND SMILE', 'VISIT THE CITY',
    ],
  },
  {
    id: 4, section: 'vowels', title: 'O', targets: ['O'], contrast: [], review: false,
    anchorWords: ['ZOO', 'BOOK', 'FOOD', 'SOON'],
    phrases: [
      'GOOD MORNING', 'GO TO SCHOOL', 'OPEN THE DOOR', 'LOOK AT THE MOON', 'SOON IT WILL SNOW',
      'NOT TOO COLD', 'HOW ARE YOU DOING', 'A BOWL OF SOUP', 'ROCK AND ROLL', 'STOP THE CLOCK',
      'THE DOG IS LOST', 'COOK SOME FOOD', 'ONE MORE ROUND', 'WORK FROM HOME', 'HOLD ON TIGHT',
      'COME ON OVER', 'LOTS OF LOVE', 'BOOKS ARE FUN',
    ],
  },
  {
    id: 5, section: 'vowels', title: 'U', targets: ['U'], contrast: [], review: false,
    anchorWords: ['FUN', 'SUN', 'BUS', 'JUMP'],
    phrases: [
      'FUN IN THE SUN', 'HURRY UP', 'CUT THE CUPCAKE', 'JUMP UP AND DOWN', 'MUSIC IS OUR THING',
      'BUG ON A RUG', 'TURN IT UP', 'PUT YOUR SHOES ON', 'RUN TO THE BUS', 'A CUP OF SUGAR',
      'TRUST YOUR GUT', 'UNDER THE SUN', 'LUNCH IS SUPER', 'BUY A NEW SUIT', 'SUMMER FUN',
      'THE DUCK IS STUCK', 'PULL AND PUSH', 'THUMBS UP',
    ],
  },
  {
    id: 6, section: 'vowels', title: 'Y', targets: ['Y'], contrast: [], review: false,
    anchorWords: ['YES', 'YOU', 'DAY', 'YEAR'],
    phrases: [
      'YES YOU CAN', 'HAPPY BIRTHDAY', 'HAVE A NICE DAY TODAY', 'YOUR BABY IS CUTE', 'YELLOW YARN',
      'STAY YOUNG', 'EVERY YEAR', 'MY TOY IS SHINY', 'ARE YOU READY', 'PLAY ALL DAY', 'WHY SO SHY',
      'SUNNY AND DRY', 'THEY SAY YES', 'YOU MAY STAY', 'FUNNY BUNNY', 'YUMMY CANDY', 'BUSY BODY',
      'STAY HAPPY',
    ],
  },
  {
    id: 7, section: 'vowels', title: 'review: vowels', targets: ['A', 'E', 'I', 'O', 'U', 'Y'], contrast: [],
    review: true,
    anchorWords: ['YOU', 'IDEA', 'QUEUE', 'EASY'],
    phrases: [
      'YOU ARE AWESOME', 'IT IS A BEAUTIFUL DAY', 'OUR HOUSE IS ON A HILL', 'EAT YOUR VEGGIES',
      'I OWE YOU ONE', 'AUDIO AND VIDEO', 'QUIET PLEASE', 'ONE TWO THREE FOUR', 'OUT OF THE BLUE',
      'USE YOUR IMAGINATION', 'A QUEUE OF PEOPLE', 'EASY AS PIE', 'THE OCEAN IS BLUE', 'I AM VERY HUNGRY',
      'OPEN YOUR EYES', 'ENJOY YOUR MEAL', 'IDEAS ARE EVERYWHERE',
    ],
  },
  {
    id: 8, section: 'hands', title: 'hands', targets: ['B', 'C', 'D'], contrast: ['A'], review: false,
    anchorWords: ['BAD', 'CAB', 'DAD', 'BED', 'CODE'],
    phrases: [
      'A BAD CAB', 'DAD CAN DANCE', 'BACK TO BED', 'CODE BY DAY', 'DOUBLE CHECK', 'BIRD ON A BRANCH',
      'CLIMB THE CLIFF', 'BUBBLE BATH', 'DO NOT DISTURB', 'COLD COFFEE', 'BIG BLUE BOAT',
      'COOKIES AND CAKE', 'DIG DEEP', 'CATCH THE BALL', 'DOCTOR DAN', 'BREAD AND BUTTER',
      'A DECADE OF CODE', 'CRAB CAKES',
    ],
  },
  {
    id: 9, section: 'hands', title: 'pointing', targets: ['F', 'G', 'H'], contrast: ['E'], review: false,
    anchorWords: ['FIGHT', 'HUG', 'FISH', 'HIGH'],
    phrases: [
      'GO FISHING', 'HIGH FIVE', 'GOOD FRIENDS', 'FIGHT THE GOOD FIGHT', 'HUGS FOR HIM', 'FROG ON A LOG',
      'FRESH FRUIT', 'HAPPY HOUR', 'GIFT FOR HER', 'THE FLAG IS HIGH', 'HELP ME FIND HIM',
      'FOLLOW THE GUIDE', 'GREAT GAME', 'HOME SWEET HOME', 'FOG ON THE HILL', 'GET THE GOLD',
      'FIFTH FLOOR', 'HANG ON TIGHT',
    ],
  },
  {
    id: 10, section: 'hands', title: 'faces', targets: ['J', 'K', 'L'], contrast: [], review: false,
    anchorWords: ['JOKE', 'LAKE', 'JELLY', 'LUCK'],
    phrases: [
      'JUST KIDDING', 'LIKE A LOCAL', 'A JAR OF JELLY', 'KEEP IT LIGHT', 'LUCKY DUCK', 'LOOK AT THE LAKE',
      'JUMP FOR JOY', 'KIND AND LOYAL', 'LEMON JUICE', 'KICK THE BALL', 'LET IT GLOW', 'JOIN THE CLUB',
      'KNOCK KNOCK', 'LITTLE KITTEN', 'BLUE JEANS AND A JACKET', 'ALL IS WELL', 'TALK TO ME LATER',
      'A JOKE A DAY',
    ],
  },
  {
    id: 11, section: 'hands', title: 'review: A–L', targets: range('A', 'L'), contrast: [], review: true,
    anchorWords: ['BAKED', 'FACE', 'CHILD', 'JIGSAW'],
    phrases: [
      'BLACK AND WHITE', 'FIND A GOOD BOOK', 'CHECK THE CALENDAR', 'HE LIKES JAZZ', 'BAKE A CHOCOLATE CAKE',
      'HIDE AND SEEK', 'A FIELD OF GOLD', 'FEED THE BIRDS', 'HAPPY BIRTHDAY JACK', 'KEEP CALM AND CARRY ON',
      'DEAL WITH IT', 'FLY LIKE A BIRD', 'CHILL VIBES', 'THE BIG BAD WOLF', 'BLACK COFFEE', 'FILL THE GLASS',
      'A HIDDEN GEM',
    ],
  },
  {
    id: 12, section: 'symbols', title: 'danger', targets: ['M', 'N'], contrast: [], review: false,
    anchorWords: ['MOON', 'MAN', 'NAME', 'MOM'],
    phrases: [
      'MAN ON THE MOON', 'MY NAME IS NINA', 'MAKE IT NOW', 'NOT MINE', 'MORE MONEY', 'NINE MINUTES',
      'MOM AND ME', 'GOOD MORNING', 'MANY MOONS AGO', 'NEVER MIND', 'MAGIC NUMBERS', 'A MAN WITH A PLAN',
      'NO MORE MONDAYS', 'MEET ME AT NOON', 'SUMMER NIGHTS', 'MINI MUFFINS', 'NEW MOON', 'MOVE ON NOW',
    ],
  },
  {
    id: 13, section: 'symbols', title: 'pennant and plane', targets: ['P', 'Q'], contrast: [], review: false,
    anchorWords: ['QUIZ', 'PUPPY', 'QUEEN', 'POP'],
    phrases: [
      'PIZZA PARTY', 'QUICK QUIZ', 'PEACE AND QUIET', 'QUEEN OF POP', 'PAPER PLANE', 'PLEASE STOP',
      'QUIET PUPPY', 'PACK A PICNIC', 'PLAY A QUICK GAME', 'SQUEEZE A PEACH', 'PURPLE PEN',
      'QUIT THE QUEUE', 'HAPPY PEOPLE', 'A QUICK PEEK', 'PICK UP THE PACE', 'STOP AND POP',
      'EQUAL PARTS', 'SPEAK UP',
    ],
  },
  {
    id: 14, section: 'symbols', title: 'weather', targets: ['R', 'S', 'T'], contrast: [], review: false,
    anchorWords: ['TRUST', 'STREETS', 'STAR', 'REST'],
    phrases: [
      'TRUST THE STARS', 'REST IS BEST', 'START THE STORY', 'STREETS OF ROME', 'SISTERS FOREVER',
      'TURN RIGHT', 'SIT STILL', 'STORM IS COMING', 'TRY THE SOUP', 'RISE AND SHINE', 'STRAWBERRY TART',
      'SUNRISE AT SEA', 'RAIN OR SHINE', 'TEST YOUR SKILLS', 'SAFE TRAVELS', 'THIRSTY THURSDAY',
      'THE BEST IS YET TO COME', 'SORT IT OUT',
    ],
  },
  {
    id: 15, section: 'symbols', title: 'crosses and stars', targets: ['V', 'W', 'X', 'Z'], contrast: ['U', 'Y'],
    review: false,
    anchorWords: ['WAX', 'VIEW', 'ZIGZAG', 'FOX'],
    phrases: [
      'WAX THE VAN', 'ZIGZAG WAY', 'VIEW FROM THE WINDOW', 'SIX ZEBRAS', 'WOW THAT IS WILD', 'FIX THE WAVE',
      'FOX IN A BOX', 'LAZY WEEKEND', 'VERY WARM WATER', 'ZERO WASTE', 'EVERY WINTER', 'WHAT IS NEXT',
      'THE ZOO IS WILD', 'VOTE WISELY', 'MIX AND WAVE', 'VIVID VIEWS', 'WAIT FOR THE BUZZ', 'A BOX OF WAX',
    ],
  },
  {
    id: 16, section: 'symbols', title: 'review: M–Z', targets: range('M', 'Z'), contrast: [], review: true,
    anchorWords: ['STORM', 'WINTER', 'QUEST', 'ZONE'],
    phrases: [
      'MOST PEOPLE SMILE', 'NOW OR NEVER', 'SUNNY WEATHER', 'TRUST YOUR VOICE', 'QUIET NIGHTS',
      'PUT ON YOUR SHOES', 'ZOOM IN ON THE MAP', 'WATER THE PLANTS', 'STOP AND SMELL THE ROSES',
      'WRITE IT DOWN', 'MONSTER TRUCK', 'SPRING STORMS', 'THE WIZARD OF OZ', 'NORTH STAR',
      'SUMMER VACATION', 'SNOW IN WINTER', 'YOUR TURN NOW',
    ],
  },
  {
    id: 17, section: 'final', title: 'everything', targets: [...LETTERS], contrast: [], review: true,
    anchorWords: ['QUICK', 'JUMP', 'LAZY', 'BROWN', 'FOX'],
    phrases: [
      'THE QUICK BROWN FOX', 'JUMPS OVER THE LAZY DOG', 'PACK MY BOX WITH FIVE JUGS', 'HOW VEXINGLY QUICK',
      'SPHINX OF BLACK QUARTZ', 'JUDGE MY VOW', 'SEND SECRET MESSAGES', 'YOU CAN READ THIS NOW',
      'KEEP CALM AND READ ON', 'WELL DONE YOU DID IT', 'THE FIVE BOXING WIZARDS', 'JUMP QUICKLY',
      'WAVES OF JOY', 'MEET ME AT MIDNIGHT', 'TALK IS CHEAP', 'YOU ARE A DINGS MASTER', 'BRAVO YOU MADE IT',
    ],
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
