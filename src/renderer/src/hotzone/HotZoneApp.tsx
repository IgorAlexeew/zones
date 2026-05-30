import React from 'react'

// The hot zone window is click-through. Hover detection happens in the main
// process via cursor polling, so this view is purely a thin visual hint.
export default function HotZoneApp(): React.JSX.Element {
  return (
    <div className="w-full h-full flex items-start justify-center">
      <div
        className="w-full h-full rounded-b-2xl"
        style={{ background: 'rgba(255,255,255,0.18)' }}
      />
    </div>
  )
}
