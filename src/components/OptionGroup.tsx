import type { ReactNode } from 'react'
import { blurAfterClick } from '../lib/browser'

interface OptionGroupProps<T extends string | number> {
  /** Accessible name of the group, e.g. "seconds". */
  label: string
  options: readonly T[]
  value: T
  onPick: (option: T) => void
  /** Text for each option; defaults to the option itself. */
  format?: (option: T) => ReactNode
}

/** A row of text buttons where exactly one is chosen (aria-pressed marks it). */
export function OptionGroup<T extends string | number>({ label, options, value, onPick, format }: OptionGroupProps<T>) {
  return (
    <div className="letter-set" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={(e) => {
            blurAfterClick(e)
            onPick(option)
          }}
        >
          {format ? format(option) : option}
        </button>
      ))}
    </div>
  )
}

interface Toggle {
  label: string
  on: boolean
  onToggle: () => void
}

/** A row of independent on/off text buttons. */
export function ToggleGroup({ label, toggles }: { label: string; toggles: Toggle[] }) {
  return (
    <div className="letter-set" role="group" aria-label={label}>
      {toggles.map(({ label: name, on, onToggle }) => (
        <button
          key={name}
          type="button"
          aria-pressed={on}
          onClick={(e) => {
            blurAfterClick(e)
            onToggle()
          }}
        >
          {name}
        </button>
      ))}
    </div>
  )
}
