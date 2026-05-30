export interface ZoneConfig {
  targetDisplay: number | null
  anchor: 'left' | 'center' | 'right'
  offsetPercent: number
  width: number
  height: number
}

export interface DisplayInfo {
  id: number
  bounds: { x: number; y: number; width: number; height: number }
  label: string
}

export interface AppApi {
  playPause: () => Promise<void>
  nextTrack: () => Promise<void>
  prevTrack: () => Promise<void>
  getVolume: () => Promise<number>
  setVolume: (level: number) => Promise<void>
  openKeyboard: () => void
  closeKeyboard: () => void
  setKeyboardFloating: (floating: boolean) => void
  startKeyboardDrag: (mode: 'move' | 'resize') => void
  endKeyboardDrag: () => void
  typeChar: (char: string) => Promise<void>
  pressSpecialKey: (key: string) => Promise<void>
  sendCombo: (combo: { ctrl: boolean; alt: boolean; shift: boolean; value: string }) => Promise<void>
  openSettings: () => void
  resizeSettings: (height: number) => void
  getAll: () => Promise<unknown>
  getZone: (displayId: number) => Promise<ZoneConfig>
  setZone: (displayId: number, config: ZoneConfig) => Promise<void>
  setConfig: (key: string, value: unknown) => Promise<void>
  getDisplays: () => Promise<DisplayInfo[]>
  toggleOverlays: () => Promise<boolean>
  getOverlaysState: () => Promise<boolean>
}

declare global {
  interface Window {
    api: AppApi
  }
}
