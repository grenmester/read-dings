import Glyph from './Glyph'
import { LETTERS, type Letter } from '../content/glyphs/glyphs'
import type { LetterSet } from '../lib/letterSets'
import { OptionGroup } from './OptionGroup'
import { blurAfterClick } from '../lib/browser'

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
      <OptionGroup
        label="letters"
        options={hasLearned ? (['learned', 'all', 'custom'] as const) : (['all', 'custom'] as const)}
        value={value}
        onPick={onChange}
        format={(set) => LABELS[set]}
      />
      {value === 'custom' && fellBack && <p className="letter-set-note">pick letters below (using all for now)</p>}
      {value === 'custom' && (
        <div className="letter-picker" role="group" aria-label="custom letters">
          {LETTERS.map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={custom.includes(l)}
              onClick={(e) => {
                blurAfterClick(e)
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
