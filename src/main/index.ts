import { app, Tray, Menu, nativeImage } from 'electron'
import { join } from 'path'
import { electronApp, optimizer } from '@electron-toolkit/utils'
import { windowManager } from './windowManager'
import { registerIpc } from './ipc'
import { openSettingsWindow } from './windows/settingsWindow'
import { configService } from './services/configService'

let tray: Tray | null = null

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
}

app.on('second-instance', () => {
  openSettingsWindow()
})

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.zones.overlay')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  registerIpc()
  windowManager.init()
  setupTray()

  applyAutostart()
})

app.on('window-all-closed', () => {
  // Keep the app alive — it lives in the tray
})

function setupTray(): void {
  const iconPath = join(__dirname, '../../resources/icon.png')
  const icon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 })
  tray = new Tray(icon)
  tray.setToolTip('Zones — Media Overlay')
  rebuildTrayMenu()
}

function rebuildTrayMenu(): void {
  if (!tray) return

  const enabled = windowManager.isEnabled()

  const menu = Menu.buildFromTemplate([
    {
      label: 'Settings',
      click: () => openSettingsWindow()
    },
    {
      label: enabled ? 'Disable Overlays' : 'Enable Overlays',
      click: () => {
        windowManager.setEnabled(!enabled)
        rebuildTrayMenu()
      }
    },
    { type: 'separator' },
    {
      label: 'Autostart',
      type: 'checkbox',
      checked: configService.get('autostart'),
      click: (item) => {
        configService.set('autostart', item.checked)
        applyAutostart()
      }
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        tray?.destroy()
        app.exit(0)
      }
    }
  ])

  tray.setContextMenu(menu)
}

function applyAutostart(): void {
  const enabled = configService.get('autostart')
  app.setLoginItemSettings({
    openAtLogin: enabled,
    name: 'Zones'
  })
}
