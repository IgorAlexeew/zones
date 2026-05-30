import { contextBridge, ipcRenderer } from 'electron'

const api = {
  // Media
  playPause: () => ipcRenderer.invoke('media:playPause'),
  nextTrack: () => ipcRenderer.invoke('media:next'),
  prevTrack: () => ipcRenderer.invoke('media:prev'),

  // Volume
  getVolume: (): Promise<number> => ipcRenderer.invoke('volume:get'),
  setVolume: (level: number): Promise<void> => ipcRenderer.invoke('volume:set', level),

  // Keyboard
  openKeyboard: () => ipcRenderer.send('keyboard:open'),
  closeKeyboard: () => ipcRenderer.send('keyboard:close'),
  setKeyboardFloating: (floating: boolean) => ipcRenderer.send('keyboard:setFloating', floating),
  startKeyboardDrag: (mode: 'move' | 'resize') => ipcRenderer.send('keyboard:dragStart', mode),
  endKeyboardDrag: () => ipcRenderer.send('keyboard:dragEnd'),
  typeChar: (char: string): Promise<void> => ipcRenderer.invoke('keyboard:type', char),
  pressSpecialKey: (key: string): Promise<void> => ipcRenderer.invoke('keyboard:special', key),
  sendCombo: (combo: {
    ctrl: boolean
    alt: boolean
    shift: boolean
    value: string
  }): Promise<void> => ipcRenderer.invoke('keyboard:combo', combo),

  // Settings
  openSettings: () => ipcRenderer.send('settings:open'),
  resizeSettings: (height: number) => ipcRenderer.send('settings:resize', height),

  // Config
  getAll: () => ipcRenderer.invoke('config:getAll'),
  getZone: (displayId: number) => ipcRenderer.invoke('config:getZone', displayId),
  setZone: (displayId: number, config: unknown) =>
    ipcRenderer.invoke('config:setZone', displayId, config),
  setConfig: (key: string, value: unknown) => ipcRenderer.invoke('config:set', key, value),
  getDisplays: () => ipcRenderer.invoke('screen:getDisplays'),

  // Overlays
  toggleOverlays: (): Promise<boolean> => ipcRenderer.invoke('overlays:toggle'),
  getOverlaysState: (): Promise<boolean> => ipcRenderer.invoke('overlays:getState')
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', api)
  } catch (e) {
    console.error(e)
  }
} else {
  // @ts-ignore
  window.api = api
}
