import { BrowserWindow, Display } from 'electron'
import { getOverlayOptions, loadPage } from './baseOverlay'
import { configService } from '../services/configService'

const DEFAULT_KEYBOARD_HEIGHT = 280

export function createKeyboardWindow(display: Display): BrowserWindow {
  const height = configService.getZone(display.id).keyboardHeight ?? DEFAULT_KEYBOARD_HEIGHT

  // Use workArea (excludes the taskbar) so the keyboard sits above the dock.
  const area = display.workArea

  const win = new BrowserWindow(
    getOverlayOptions(
      {
        width: area.width,
        height,
        focusable: false,
        show: false,
        roundedCorners: false
      },
      { acrylic: true }
    )
  )

  win.setAlwaysOnTop(true, 'screen-saver')

  win.setBounds({
    x: area.x,
    y: area.y + area.height - height,
    width: area.width,
    height
  })

  loadPage(win, 'keyboard')
  return win
}
