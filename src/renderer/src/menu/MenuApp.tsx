import React, { useEffect, useState, useCallback } from 'react'
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Keyboard } from 'lucide-react'
import { cn } from '../lib/utils'
import VolumeSlider from './VolumeSlider'

export default function MenuApp(): React.JSX.Element {
  const [volume, setVolume] = useState(50)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    window.api.getVolume().then(setVolume).catch(console.error)
  }, [])

  const handlePlayPause = useCallback(async () => {
    await window.api.playPause()
    setIsPlaying((p) => !p)
  }, [])

  const handlePrev = useCallback(async () => {
    await window.api.prevTrack()
  }, [])

  const handleNext = useCallback(async () => {
    await window.api.nextTrack()
  }, [])

  const handleVolume = useCallback(async (val: number) => {
    setVolume(val)
    await window.api.setVolume(val)
  }, [])

  const handleOpenKeyboard = useCallback(() => {
    window.api.openKeyboard()
  }, [])

  return (
    <div
      className="w-full h-full flex items-center gap-3 px-4"
      style={{ background: 'rgba(18, 18, 26, 0.45)' }}
    >
      {/* Prev */}
      <IconButton onClick={handlePrev} title="Previous">
        <SkipBack size={16} />
      </IconButton>

      {/* Play/Pause */}
      <IconButton onClick={handlePlayPause} title="Play / Pause" primary>
        {isPlaying ? <Pause size={18} /> : <Play size={18} />}
      </IconButton>

      {/* Next */}
      <IconButton onClick={handleNext} title="Next">
        <SkipForward size={16} />
      </IconButton>

      <div className="w-px h-6 bg-white/10 mx-1" />

      {/* Volume */}
      {volume === 0 ? (
        <VolumeX size={14} className="text-white/50 shrink-0" />
      ) : (
        <Volume2 size={14} className="text-white/50 shrink-0" />
      )}
      <VolumeSlider value={volume} onChange={handleVolume} />

      <div className="w-px h-6 bg-white/10 mx-1" />

      {/* Keyboard */}
      <IconButton onClick={handleOpenKeyboard} title="Open Keyboard">
        <Keyboard size={16} />
      </IconButton>
    </div>
  )
}

function IconButton({
  children,
  onClick,
  title,
  primary = false
}: {
  children: React.ReactNode
  onClick: () => void
  title?: string
  primary?: boolean
}): React.JSX.Element {
  return (
    <button
      onClick={onClick}
      title={title}
      className={cn(
        'flex items-center justify-center rounded-full transition-all duration-150 shrink-0',
        'focus:outline-none',
        primary
          ? 'w-8 h-8 bg-white/15 hover:bg-white/25 text-white'
          : 'w-7 h-7 text-white/70 hover:text-white hover:bg-white/10'
      )}
    >
      {children}
    </button>
  )
}
