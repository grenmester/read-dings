// Glyphs Tabler doesn't have, drawn to match its style:
// 24x24 grid, 2px stroke, round caps and joins, no fill.
export const CUSTOM_SVG = {
  // ok hand: three fingers up, thumb and index closed into a ring
  B:
    '<path d="M11 12v-8.5a1.5 1.5 0 1 1 3 0v8.5" />' +
    '<path d="M14 5.5a1.5 1.5 0 0 1 3 0v6.5" />' +
    '<path d="M17 7.5a1.5 1.5 0 0 1 3 0v8.5a6 6 0 0 1 -6 6h-2a6 6 0 0 1 -4.9 -2.6l.4 -3.4" />' +
    '<path d="M4 12.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0" />',
  // solid cross: the same cross as U, filled in
  V: '<path d="M10 21h4v-9h5v-4h-5v-5h-4v5h-5v4h5z" fill="currentColor" />',
  // celtic cross: a cross with a ring around the crossing
  W: '<path d="M12 3v18" /><path d="M5 9h14" /><path d="M8 9a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" />',
  // maltese cross: four arrowhead arms meeting in the middle
  X:
    '<path d="M12 12l-3.5 -9l3.5 2.5l3.5 -2.5z" />' +
    '<path d="M12 12l9 -3.5l-2.5 3.5l2.5 3.5z" />' +
    '<path d="M12 12l3.5 9l-3.5 -2.5l-3.5 2.5z" />' +
    '<path d="M12 12l-9 3.5l2.5 -3.5l-2.5 -3.5z" />',
  // star and crescent: crescent opening right with a star in the gap
  Z:
    '<path d="M16.1 5.9a8 8 0 1 0 0 12.2a6.5 6.5 0 1 1 0 -12.2z" />' +
    '<path d="M18 8.5l.82 2.37l2.51 .05l-2 1.51l.73 2.4l-2.06 -1.43l-2.06 1.43l.73 -2.4l-2 -1.51l2.51 -.05z" />',
} as const
