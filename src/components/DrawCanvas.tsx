import { useEffect, useRef, type PointerEvent } from 'react'

/**
 * Freehand drawing surface for mouse, touch and stylus. Remount it (via `key`) to clear.
 * `onStroke` runs whenever a stroke starts, so the page knows the canvas isn't blank.
 */
export default function DrawCanvas({ onStroke }: { onStroke?: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const last = useRef<{ x: number; y: number } | null>(null)

  // Match the backing store to the displayed size so lines stay sharp on high-DPI screens.
  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const dpr = window.devicePixelRatio || 1
    const { width, height } = el.getBoundingClientRect()
    el.width = Math.round(width * dpr)
    el.height = Math.round(height * dpr)
    ctx.scale(dpr, dpr)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = Math.max(4, width / 40)
  }, [])

  // Read the ink per stroke so a theme change mid-drawing is picked up.
  const ink = () => getComputedStyle(document.documentElement).getPropertyValue('--fg').trim() || '#888'

  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    // Only the main button (or a touch or pen) draws; right-click is for the browser.
    if (e.button !== 0) return
    onStroke?.()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    last.current = point(e)
    // A tap with no movement still leaves a dot.
    const ctx = e.currentTarget.getContext('2d')
    if (!ctx) return
    ctx.strokeStyle = ink()
    ctx.beginPath()
    ctx.moveTo(last.current.x, last.current.y)
    ctx.lineTo(last.current.x + 0.01, last.current.y)
    ctx.stroke()
  }

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!last.current) return
    const ctx = e.currentTarget.getContext('2d')
    if (!ctx) return
    const next = point(e)
    ctx.beginPath()
    ctx.moveTo(last.current.x, last.current.y)
    ctx.lineTo(next.x, next.y)
    ctx.stroke()
    last.current = next
  }

  const onUp = () => {
    last.current = null
  }

  return (
    <canvas
      ref={canvas}
      className="draw-canvas"
      aria-label="drawing area"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerLeave={onUp}
    />
  )
}
