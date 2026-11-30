import type { LetterSet } from '../lib/letterSets'

interface Props {
  value: LetterSet
  onChange: (set: LetterSet) => void
  /** True when "learned" had nothing to offer and every letter is in use. */
  fellBack: boolean
}

export default function LetterSetToggle({ value, onChange, fellBack }: Props) {
  return (
    <div className="letter-set" role="group" aria-label="letters">
      {(['learned', 'all'] as const).map((set) => (
        <button
          key={set}
          type="button"
          aria-pressed={value === set}
          onClick={(e) => {
            if (e.detail > 0) e.currentTarget.blur()
            onChange(set)
          }}
        >
          {set === 'learned' ? 'learned' : 'all A–Z'}
        </button>
      ))}
      {value === 'learned' && fellBack && <span className="letter-set-note">no lessons done yet, so using all</span>}
    </div>
  )
}
