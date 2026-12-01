import { useState, type MouseEvent } from 'react'
import { resetProgress } from '../lib/progress'

// After a mouse click, drop focus so a later Enter doesn't click it again.
const noBlur = (e: MouseEvent<HTMLButtonElement>) => e.detail > 0 && e.currentTarget.blur()

/** "reset all progress", with an inline confirm. */
export default function ResetProgress({ onReset }: { onReset: () => void }) {
  const [confirming, setConfirming] = useState(false)

  return (
    <div className="progress-controls">
      {confirming ? (
        <span className="confirm">
          reset all progress?
          <button
            type="button"
            className="text-button danger"
            onClick={(e) => {
              noBlur(e)
              resetProgress()
              setConfirming(false)
              onReset()
            }}
          >
            yes, reset
          </button>
          <button type="button" className="text-button" onClick={(e) => (noBlur(e), setConfirming(false))}>
            cancel
          </button>
        </span>
      ) : (
        <button type="button" className="text-button" onClick={(e) => (noBlur(e), setConfirming(true))}>
          reset all progress
        </button>
      )}
    </div>
  )
}
