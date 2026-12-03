import { useState } from 'react'
import { resetProgress } from '../lib/progress'
import { blurAfterClick } from '../lib/browser'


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
              blurAfterClick(e)
              resetProgress()
              setConfirming(false)
              onReset()
            }}
          >
            yes, reset
          </button>
          <button type="button" className="text-button" onClick={(e) => (blurAfterClick(e), setConfirming(false))}>
            cancel
          </button>
        </span>
      ) : (
        <button type="button" className="text-button" onClick={(e) => (blurAfterClick(e), setConfirming(true))}>
          reset all progress
        </button>
      )}
    </div>
  )
}
