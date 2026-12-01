import Glyph from '../glyphs/Glyph'
import { LETTERS, type Letter } from '../glyphs/glyphs'
import type { LetterSet } from '../lib/letterSets'

interface Props {
  value: LetterSet
  onChange: (set: LetterSet) => void
  /** True when the custom set is empty and every letter is in use. */
  fellBack: boolean
  /** Letters picked for the custom set. */
  custom: readonly Letter[]
  onToggleLetter: (letter: Letter) => void
  /** "learned" is only offered once a lesson is done. */
  hasLearned: boolean
}

const LABELS: Record<LetterSet, string> = { learned: 'learned', all: 'all A–Z', custom: 'custom' }

export default function LetterSetToggle({ value, onChange, fellBack, custom, onToggleLetter, hasLearned }: Props) {
  return (
    <div className="letter-set-wrap">
      <div className="letter-set" role="group" aria-label="letters">
        {(hasLearned ? (['learned', 'all', 'custom'] as const) : (['all', 'custom'] as const)).map((set) => (
          <button
            key={set}
            type="button"
            aria-pressed={value === set}
            onClick={(e) => {
              if (e.detail > 0) e.currentTarget.blur()
              onChange(set)
            }}
          >
            {LABELS[set]}
          </button>
        ))}
        {value === 'custom' && fellBack && <span className="letter-set-note">pick letters below (using all for now)</span>}
      </div>
      {value === 'custom' && (
        <div className="letter-picker" role="group" aria-label="custom letters">
          {LETTERS.map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={custom.includes(l)}
              onClick={(e) => {
                if (e.detail > 0) e.currentTarget.blur()
                onToggleLetter(l)
              }}
            >
              <Glyph letter={l} size={20} />
              <span>{l}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
