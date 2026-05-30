import { ipcMain, screen, BrowserWindow } from 'electron'
import { mediaService } from './services/mediaService'
import { volumeService } from './services/volumeService'
import { keyboardService } from './services/keyboardService'
import { configService } from './services/configService'
import { windowManager } from './windowManager'
import { openSettingsWindow } from './windows/settingsWindow'

export function registerIpc(): void {
  // --- Media ---
  ipcMain.handle('media:playPause', async () => {
    await mediaService.playPause()
  })

  ipcMain.handle('media:next', async () => {
    await mediaService.nextTrack()
  })

  ipcMain.handle('media:prev', async () => {
    await mediaService.prevTrack()
  })

  // --- Volume ---
  ipcMain.handle('volume:get', async () => {
    return volumeService.getVolume()
  })

  ipcMain.handle('volume:set', async (_event, level: number) => {
    await volumeService.setVolume(level)
  })

  // --- Keyboard ---
  ipcMain.on('keyboard:open', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (!win) return
    const bounds = win.getBounds()
    const display = screen.getDisplayNearestPoint({ x: bounds.x, y: bounds.y })
    windowManager.showKeyboard(display.id)
  })

  ipcMain.on('keyboard:close', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (!win) return
    const bounds = win.getBounds()
    const display = screen.getDisplayNearestPoint({ x: bounds.x, y: bounds.y })
    windowManager.hideKeyboard(display.id)
  })

  ipcMain.on('keyboard:setFloating', (event, floating: boolean) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (win) windowManager.setKeyboardFloating(win, floating)
  })

  ipcMain.on('keyboard:dragStart', (event, mode: 'move' | 'resize') => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (win) windowManager.startKeyboardDrag(win, mode)
  })

  ipcMain.on('keyboard:dragEnd', () => {
    windowManager.endKeyboardDrag()
  })

  ipcMain.handle('keyboard:type', async (_event, char: string) => {
    await keyboardService.typeChar(char)
  })

  ipcMain.handle('keyboard:special', async (_event, key: string) => {
    await keyboardService.pressSpecialKey(key)
  })

  ipcMain.handle(
    'keyboard:combo',
    async (_event, combo: { ctrl: boolean; alt: boolean; shift: boolean; value: string }) => {
      await keyboardService.pressCombo(combo)
    }
  )

  // --- Settings ---
  ipcMain.on('settings:open', () => {
    openSettingsWindow()
  })

  ipcMain.on('settings:resize', (event, height: number) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (!win) return
    const [width] = win.getContentSize()
    win.setContentSize(width, Math.max(1, Math.ceil(height)))
  })

  // --- Config ---
  ipcMain.handle('config:getAll', () => {
    return configService.getAll()
  })

  ipcMain.handle('config:getZone', (_event, displayId: number) => {
    return configService.getZone(displayId)
  })

  ipcMain.handle('config:setZone', (_event, displayId: number, config) => {
    configService.setZone(displayId, config)
    windowManager.reloadZoneConfig(displayId)
  })

  ipcMain.handle('config:set', (_event, key: string, value) => {
    configService.set(key as keyof ReturnType<typeof configService.getAll>, value)
  })

  ipcMain.handle('screen:getDisplays', () => {
    return screen.getAllDisplays().map((d) => ({ id: d.id, bounds: d.bounds, label: d.label }))
  })

  // --- Overlays toggle ---
  ipcMain.handle('overlays:toggle', () => {
    const current = windowManager.isEnabled()
    windowManager.setEnabled(!current)
    return !current
  })

  ipcMain.handle('overlays:getState', () => {
    return windowManager.isEnabled()
  })
}
