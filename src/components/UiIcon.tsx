// Interface icons from Tabler Icons (MIT), drawn like the glyphs (24 grid, 2px round strokes).
const PATHS = {
  contrast: ['M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0', 'M12 17a5 5 0 0 0 0 -10v10'],
  menu: ['M4 6l16 0', 'M4 12l16 0', 'M4 18l16 0'],
  close: ['M18 6l-12 12', 'M6 6l12 12'],
}

export type UiIconName = keyof typeof PATHS

/** A decorative icon; the button around it carries the accessible name. */
export default function UiIcon({ name, size }: { name: UiIconName; size?: number }) {
  return (
    <svg
      className="ui-icon"
      viewBox="0 0 24 24"
      width={size ?? 22}
      height={size ?? 22}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}
