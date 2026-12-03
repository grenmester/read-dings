import { GLYPHS, type Letter } from '../content/glyphs/glyphs'

interface Props {
  letter: Letter
  /** Size in px; defaults to 1em so the glyph scales with text. */
  size?: number
  /** Accessible name. Unlabelled glyphs are hidden so quizzes don't leak answers. */
  label?: string
  className?: string
}

export default function Glyph({ letter, size, label, className }: Props) {
  const dim = size ?? '1em'
  return (
    <svg
      className={className ? `glyph ${className}` : 'glyph'}
      width={dim}
      height={dim}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      // Markup is bundled glyph data, never user input.
      dangerouslySetInnerHTML={{ __html: GLYPHS[letter].svg }}
    />
  )
}
