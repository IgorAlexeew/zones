import { BrowserWindow } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'

const PRELOAD_PATH = join(__dirname, '../preload/index.js')

let settingsWin: BrowserWindow | null = null

export function openSettingsWindow(): BrowserWindow {
  if (settingsWin && !settingsWin.isDestroyed()) {
    settingsWin.focus()
    return settingsWin
  }

  settingsWin = new BrowserWindow({
    width: 520,
    height: 600,
    title: 'Zones — Settings',
    backgroundColor: '#111116',
    frame: true,
    resizable: false,
    alwaysOnTop: false,
    skipTaskbar: false,
    webPreferences: {
      preload: PRELOAD_PATH,
      sandbox: false,
      contextIsolation: true
    }
  })

  settingsWin.setMenuBarVisibility(false)

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    settingsWin.loadURL(`${process.env['ELECTRON_RENDERER_URL']}/settings.html`)
  } else {
    settingsWin.loadFile(join(__dirname, '../renderer/settings.html'))
  }

  settingsWin.on('closed', () => {
    settingsWin = null
  })

  return settingsWin
}
