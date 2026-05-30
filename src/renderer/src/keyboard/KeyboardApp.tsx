import React, { useCallback, useRef, useState } from 'react'
import { Settings, X, PictureInPicture2, PanelBottom, GripHorizontal, MoveDiagonal2 } from 'lucide-react'
import { cn } from '../lib/utils'
import { LAYOUTS, LangCode, KeyDef } from './keyboardLayout'

const isLetter = (value: string): boolean =>
  value.length === 1 && value.toLowerCase() !== value.toUpperCase()

// Modifier keys that latch (stay held) until the next non-modifier key.
const STICKY = new Set(['Control', 'Alt'])

const keyDisplay = (def: KeyDef): string =>
  isLetter(def.value) ? def.value.toUpperCase() : def.label

export default function KeyboardApp(): React.JSX.Element {
  const [pressed, setPressed] = useState<string | null>(null)
  const [caps, setCaps] = useState(false)
  const [shift, setShift] = useState(false)
  const [ctrl, setCtrl] = useState(false)
  const [alt, setAlt] = useState(false)
  const [lang, setLang] = useState<LangCode>('en')
  const [lastCombo, setLastCombo] = useState<string | null>(null)
  const [floating, setFloating] = useState(false)
  const comboTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Effective uppercase for letters: caps and shift cancel each other out.
  const upper = caps !== shift
  const rows = LAYOUTS[lang]
  const comboActive = ctrl || alt

  const formatMods = (c: boolean, a: boolean, s: boolean): string[] =>
    [c && 'Ctrl', a && 'Alt', s && 'Shift'].filter(Boolean) as string[]

  const pendingMods = formatMods(ctrl, alt, shift)
  const comboText = lastCombo ?? (pendingMods.length ? pendingMods.join(' + ') + ' + …' : null)

  const handleKey = useCallback(
    async (key: KeyDef) => {
      setPressed(key.value)
      setTimeout(() => setPressed(null), 120)

      // Local-only modifiers (not sent to the OS).
      if (key.value === 'CapsLock') {
        setCaps((c) => !c)
        return
      }
      if (key.value === 'Shift') {
        setShift((s) => !s)
        return
      }
      if (key.value === '__lang__') {
        setLang((l) => (l === 'en' ? 'ru' : 'en'))
        return
      }
      if (STICKY.has(key.value)) {
        if (key.value === 'Control') setCtrl((c) => !c)
        else setAlt((a) => !a)
        return
      }

      // Combination mode: a real key while Ctrl/Alt are latched fires a chord.
      if (comboActive) {
        await window.api.sendCombo({ ctrl, alt, shift, value: key.value })
        const label = [...formatMods(ctrl, alt, shift), keyDisplay(key)].join(' + ')
        setLastCombo(label)
        setCtrl(false)
        setAlt(false)
        setShift(false)
        if (comboTimer.current) clearTimeout(comboTimer.current)
        comboTimer.current = setTimeout(() => setLastCombo(null), 1200)
        return
      }

      if (key.special) {
        await window.api.pressSpecialKey(key.value)
        return
      }

      const char = isLetter(key.value) && upper ? key.value.toUpperCase() : key.value
      await window.api.typeChar(char)

      // Mobile-style shift: consumed after a single character.
      if (shift) setShift(false)
    },
    [upper, shift, ctrl, alt, comboActive]
  )

  const toggleFloating = useCallback(() => {
    const next = !floating
    setFloating(next)
    window.api.setKeyboardFloating(next)
  }, [floating])

  const handleDragDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    window.api.startKeyboardDrag('move')
  }, [])

  const handleResizeDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    window.api.startKeyboardDrag('resize')
  }, [])

  const handleDragEnd = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    window.api.endKeyboardDrag()
    e.currentTarget.releasePointerCapture(e.pointerId)
  }, [])

  return (
    <div
      className="relative w-full h-full flex flex-col gap-1.5 px-3 py-2"
      style={{ background: 'rgba(12, 12, 18, 0.5)' }}
    >
      <div className="flex items-center gap-2 w-full h-7 shrink-0">
        <button
          onMouseDown={() => window.api.openSettings()}
          className="h-7 px-2 rounded-md bg-white/10 hover:bg-white/20 text-white/70 flex items-center select-none focus:outline-none"
        >
          <Settings size={16} />
        </button>

        <button
          onMouseDown={toggleFloating}
          title={floating ? 'Dock keyboard' : 'Floating window'}
          className={cn(
            'h-7 px-2 rounded-md flex items-center select-none focus:outline-none',
            floating
              ? 'bg-indigo-500/70 text-white'
              : 'bg-white/10 hover:bg-white/20 text-white/70'
          )}
        >
          {floating ? <PanelBottom size={16} /> : <PictureInPicture2 size={16} />}
        </button>

        <div
          className={cn(
            'flex-1 flex items-center justify-center gap-2 text-sm font-medium select-none',
            floating && 'cursor-move'
          )}
          onPointerDown={floating ? handleDragDown : undefined}
          onPointerUp={floating ? handleDragEnd : undefined}
          onPointerCancel={floating ? handleDragEnd : undefined}
        >
          {floating && <GripHorizontal size={14} className="text-white/30" />}
          {comboText ? (
            <span className="px-3 py-0.5 rounded-md bg-amber-500/20 text-amber-200">
              {comboText}
            </span>
          ) : (
            <span className="text-white/30">
              {floating ? 'Drag to move' : 'Combination mode: tap Ctrl / Alt'}
            </span>
          )}
        </div>

        <button
          onMouseDown={() => window.api.closeKeyboard()}
          className="h-7 px-2 rounded-md bg-red-500/20 hover:bg-red-500/40 text-red-300 flex items-center select-none focus:outline-none"
        >
          <X size={16} />
        </button>
      </div>

      {rows.map((row, ri) => (
        <div key={ri} className="flex gap-1 w-full flex-1 min-h-0">
          {row.map((key, ki) => (
            <Key
              key={ki}
              def={key}
              isPressed={pressed === key.value}
              accent={
                (key.value === 'CapsLock' && caps) || (key.value === 'Shift' && shift)
                  ? 'indigo'
                  : (key.value === 'Control' && ctrl) || (key.value === 'Alt' && alt)
                    ? 'amber'
                    : undefined
              }
              upper={upper}
              onPress={handleKey}
            />
          ))}
        </div>
      ))}

      {floating && (
        <div
          onPointerDown={handleResizeDown}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
          title="Resize"
          className="absolute bottom-0 right-0 w-5 h-5 flex items-end justify-end p-0.5 text-white/40 hover:text-white/80 cursor-nwse-resize select-none"
        >
          <MoveDiagonal2 size={14} />
        </div>
      )}
    </div>
  )
}

function Key({
  def,
  isPressed,
  accent,
  upper,
  onPress
}: {
  def: KeyDef
  isPressed: boolean
  accent?: 'indigo' | 'amber'
  upper: boolean
  onPress: (key: KeyDef) => void
}): React.JSX.Element {
  const label = isLetter(def.value) ? (upper ? def.value.toUpperCase() : def.value) : def.label

  return (
    <button
      onMouseDown={() => onPress(def)}
      style={def.fixed ? { flex: `0 0 ${def.fixed}px` } : { flex: def.wide ?? 1 }}
      className={cn(
        'h-full min-h-0 rounded-md text-sm font-medium select-none',
        'transition-all duration-75',
        'focus:outline-none',
        accent === 'indigo'
          ? 'bg-indigo-500/70 text-white'
          : accent === 'amber'
            ? 'bg-amber-500/70 text-white'
            : def.special
              ? 'bg-white/10 hover:bg-white/20 text-white/70'
              : 'bg-white/8 hover:bg-white/15 text-white',
        isPressed && 'scale-95 brightness-75'
      )}
    >
      {label}
    </button>
  )
}
