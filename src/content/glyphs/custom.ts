// Glyphs Tabler doesn't have (or that needed a closer match), drawn to match its style:
// 24x24 grid, 2px stroke, round caps and joins, no fill.
export const CUSTOM_SVG = {
  // victory hand: Tabler's two-finger hand with the fingers spread into a V
  A:
    '<path d="M8 13v-8.5a1.5 1.5 0 0 1 3 0v7.5" transform="rotate(-8 9.5 13)" />' +
    '<path d="M11 12v-8.5a1.5 1.5 0 0 1 3 0v8.5" transform="rotate(8 12.5 12)" />' +
    '<path d="M14.5 12a1.5 1.5 0 0 1 2.5 -1" />' +
    '<path d="M17 11.5a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1 -6 6h-2h.208a6 6 0 0 1 -5.012 -2.7a69.74 69.74 0 0 1 -.196 -.3c-.312 -.479 -1.407 -2.388 -3.286 -5.728a1.5 1.5 0 0 1 .536 -2.022a1.867 1.867 0 0 1 2.28 .28l1.47 1.47" />',
  // ok hand: two fingers raised and leaning left; the index finger points left and the thumb rises
  // to meet its tip, leaving a hole between them
  B:
    // The raised fingers share a line, like Tabler's hands, and lean left about the knuckles.
    '<g transform="translate(0 13) skewX(25) translate(0 -13)">' +
    '<path d="M13 9.5v-4.5a1.5 1.5 0 0 1 3 0v8" />' +
    '<path d="M16 5a1.5 1.5 0 0 1 3 0v8" />' +
    '</g>' +
    '<path d="M19 13v3a6 6 0 0 1 -6 6h-2a6 6 0 0 1 -5.2 -3c-1.3 -1 -2 -2.5 -2 -4.5a1.5 1.5 0 0 1 3 0v3.3" />' +
    '<path d="M11.4 9.5h-5.9a1.5 1.5 0 0 0 0 3h3.3" />' +
    '<path d="M8.8 12.5h1.7c1.2 0 2 1.2 1.6 2.4l-.7 2c-.4 1 -1.4 1.6 -2.4 1.4l-2.2 -.5" />',
  // shadowed cross: an outlined cross with a drop shadow below and to the right; the shadow is
  // stroked as well as filled so its corners are rounded like the cross
  V:
    '<path d="M8.5 2h4v4h5v4h-5v9h-4v-9h-5v-4h5z" />' +
    '<path d="M12.5 10h5v-2h2v4h-5v9h-4v-2h2z" fill="currentColor" />' +
    '<path d="M12.5 4h2v2h-2z" fill="currentColor" />' +
    '<path d="M5.5 10h3v2h-3z" fill="currentColor" />',
  // celtic cross: a cross with a ring around the crossing
  W: '<path d="M12 3v18" /><path d="M5 9h14" /><path d="M8 9a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" />',
  // maltese cross: four arrowhead arms meeting in the middle
  X:
    '<path d="M12 12l-3.5 -9l3.5 2.5l3.5 -2.5z" />' +
    '<path d="M12 12l9 -3.5l-2.5 3.5l2.5 3.5z" />' +
    '<path d="M12 12l3.5 9l-3.5 -2.5l-3.5 2.5z" />' +
    '<path d="M12 12l-9 3.5l2.5 -3.5l-2.5 -3.5z" />',
  // six-pointed star: two equilateral triangles around the same center, so the six lines cross
  // each other at thirds of their length
  Y: '<path d="M12 2.5l8.23 14.25h-16.46z" /><path d="M12 21.5l-8.23 -14.25h16.46z" />',
  // raised hand: Tabler's hand-stop with the fingers spread a little
  I:
    '<path d="M8 13v-7.5a1.5 1.5 0 0 1 3 0v6.5" transform="rotate(-12 9.5 13)" />' +
    '<path d="M11 12v-8.5a1.5 1.5 0 0 1 3 0v8.5" transform="rotate(-4 12.5 12)" />' +
    '<path d="M14 12v-6.5a1.5 1.5 0 0 1 3 0v6.5" transform="rotate(5 15.5 12)" />' +
    '<path d="M17 7.5a1.5 1.5 0 0 1 3 0v8.5a6 6 0 0 1 -6 6h-2h.208a6 6 0 0 1 -5.012 -2.7a69.74 69.74 0 0 1 -.196 -.3c-.312 -.479 -1.407 -2.388 -3.286 -5.728a1.5 1.5 0 0 1 .536 -2.022a1.867 1.867 0 0 1 2.28 .28l1.47 1.47" />',
  // star and crescent: crescent opening right with a star in the gap
  Z:
    '<path d="M16.1 5.9a8 8 0 1 0 0 12.2a6.5 6.5 0 1 1 0 -12.2z" />' +
    '<path d="M18 8.5l.82 2.37l2.51 .05l-2 1.51l.73 2.4l-2.06 -1.43l-2.06 1.43l.73 -2.4l-2 -1.51l2.51 -.05z" />',
} as const
