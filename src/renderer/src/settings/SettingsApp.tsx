import React, { useEffect, useRef, useState, useCallback } from 'react'
import { cn } from '../lib/utils'

interface ZoneConfig {
  targetDisplay: number | null
  anchor: 'left' | 'center' | 'right'
  offsetPercent: number
  width: number
  height: number
  keyboardHeight: number
}

interface DisplayInfo {
  id: number
  bounds: { x: number; y: number; width: number; height: number }
  label: string
}

const DEFAULT_ZONE: ZoneConfig = {
  targetDisplay: null,
  anchor: 'center',
  offsetPercent: 50,
  width: 300,
  height: 4,
  keyboardHeight: 280
}

export default function SettingsApp(): React.JSX.Element {
  const [displays, setDisplays] = useState<DisplayInfo[]>([])
  const [selectedDisplay, setSelectedDisplay] = useState<number | null>(null)
  const [zone, setZone] = useState<ZoneConfig>(DEFAULT_ZONE)
  const [saved, setSaved] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  // Size the window to fit the content.
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const sync = (): void => window.api.resizeSettings(el.offsetHeight)
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    window.api.getDisplays().then((d) => {
      setDisplays(d)
      if (d.length > 0) {
        setSelectedDisplay(d[0].id)
      }
    })
  }, [])

  useEffect(() => {
    if (selectedDisplay === null) return
    window.api.getZone(selectedDisplay).then((z) => setZone({ ...DEFAULT_ZONE, ...z }))
  }, [selectedDisplay])

  const handleSave = useCallback(async () => {
    if (selectedDisplay === null) return
    await window.api.setZone(selectedDisplay, { ...zone, targetDisplay: selectedDisplay })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [selectedDisplay, zone])

  return (
    <div
      ref={rootRef}
      className="p-6 text-white"
      style={{ background: '#111116', fontFamily: 'Segoe UI, sans-serif' }}
    >
      <h1 className="text-lg font-semibold mb-6 text-white/90">Zones — Settings</h1>

      {/* Display selector */}
      <Section title="Monitor">
        <div className="flex flex-wrap gap-2">
          {displays.map((d) => (
            <button
              key={d.id}
              onClick={() => setSelectedDisplay(d.id)}
              className={cn(
                'px-3 py-1.5 rounded-md text-sm border transition-colors',
                selectedDisplay === d.id
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
              )}
            >
              {d.label || `Display ${d.id}`}
            </button>
          ))}
        </div>
      </Section>

      {/* Zone geometry */}
      <Section title="Hot Zone">
        <div className="flex flex-col gap-4">
          <Slider
            label="Width"
            unit="px"
            min={100}
            max={3000}
            step={10}
            value={zone.width}
            onChange={(v) => setZone((z) => ({ ...z, width: v }))}
          />
          <Slider
            label="Height"
            unit="px"
            min={2}
            max={40}
            step={1}
            value={zone.height}
            onChange={(v) => setZone((z) => ({ ...z, height: v }))}
          />
          <Field label="Anchor">
            <select
              value={zone.anchor}
              onChange={(e) =>
                setZone((z) => ({ ...z, anchor: e.target.value as ZoneConfig['anchor'] }))
              }
              className="input-field"
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </Field>
          <Slider
            label="Horizontal offset"
            unit="%"
            min={0}
            max={100}
            step={1}
            value={zone.offsetPercent}
            disabled={zone.anchor !== 'center'}
            onChange={(v) => setZone((z) => ({ ...z, offsetPercent: v }))}
          />
        </div>
      </Section>

      {/* Keyboard */}
      <Section title="Keyboard">
        <Slider
          label="Height"
          unit="px"
          min={120}
          max={600}
          step={10}
          value={zone.keyboardHeight}
          onChange={(v) => setZone((z) => ({ ...z, keyboardHeight: v }))}
        />
      </Section>

      <button
        onClick={handleSave}
        className={cn(
          'mt-6 px-6 py-2 rounded-lg text-sm font-medium transition-all',
          saved ? 'bg-green-600 text-white' : 'bg-indigo-600 hover:bg-indigo-500 text-white'
        )}
      >
        {saved ? 'Saved!' : 'Save'}
      </button>

      <style>{`
        .input-field {
          width: 100%;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 6px;
          padding: 6px 10px;
          color: white;
          font-size: 13px;
          outline: none;
        }
        .input-field:focus {
          border-color: rgba(99,102,241,0.7);
        }
        select.input-field option {
          background: #1a1a24;
        }
        input[type='range'] {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 4px;
          border-radius: 999px;
          background: rgba(255,255,255,0.15);
          outline: none;
        }
        input[type='range']::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #6366f1;
          cursor: pointer;
        }
        input[type='range']:disabled {
          opacity: 0.35;
        }
        input[type='range']:disabled::-webkit-slider-thumb {
          cursor: not-allowed;
        }
      `}</style>
    </div>
  )
}

function Section({
  title,
  children
}: {
  title: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div className="mb-5">
      <p className="text-xs font-medium text-white/40 uppercase tracking-widest mb-3">{title}</p>
      {children}
    </div>
  )
}

function Field({
  label,
  children
}: {
  label: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div>
      <label className="block text-xs text-white/50 mb-1">{label}</label>
      {children}
    </div>
  )
}

function Slider({
  label,
  unit,
  min,
  max,
  step,
  value,
  disabled = false,
  onChange
}: {
  label: string
  unit: string
  min: number
  max: number
  step: number
  value: number
  disabled?: boolean
  onChange: (value: number) => void
}): React.JSX.Element {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs text-white/50">{label}</label>
        <span className="text-xs font-medium text-white/80 tabular-nums">
          {value} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}
