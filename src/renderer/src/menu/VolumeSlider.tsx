import React, { useRef, useCallback } from 'react'

interface Props {
  value: number
  onChange: (val: number) => void
}

export default function VolumeSlider({ value, onChange }: Props): React.JSX.Element {
  const trackRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const update = useCallback(
    (clientX: number) => {
      const rect = trackRef.current?.getBoundingClientRect()
      if (!rect) return
      const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
      onChange(Math.round(pct * 100))
    },
    [onChange]
  )

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId)
      dragging.current = true
      update(e.clientX)
    },
    [update]
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragging.current) return
      update(e.clientX)
    },
    [update]
  )

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = false
    e.currentTarget.releasePointerCapture(e.pointerId)
  }, [])

  return (
    <div
      className="relative flex-1 flex items-center h-5 cursor-pointer group"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <div ref={trackRef} className="relative w-full h-1 rounded-full bg-white/15">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-white/70 group-hover:bg-white transition-colors"
          style={{ width: `${value}%` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ left: `calc(${value}% - 6px)` }}
        />
      </div>
    </div>
  )
}
