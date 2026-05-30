import { BrowserWindow, Display } from 'electron'
import { getOverlayOptions, loadPage } from './baseOverlay'
import { ZoneConfig } from '../services/configService'

const MENU_WIDTH = 420
const MENU_HEIGHT = 60
const MENU_GAP = 5

export function createMenuWindow(
  display: Display,
  _zoneConfig: ZoneConfig,
  hotZoneBounds: Electron.Rectangle
): BrowserWindow {
  const win = new BrowserWindow(
    getOverlayOptions(
      {
        width: MENU_WIDTH,
        height: MENU_HEIGHT,
        focusable: true,
        show: false
      },
      { acrylic: true }
    )
  )

  win.setAlwaysOnTop(true, 'screen-saver')

  const x = clamp(
    hotZoneBounds.x + Math.round((hotZoneBounds.width - MENU_WIDTH) / 2),
    display.bounds.x,
    display.bounds.x + display.bounds.width - MENU_WIDTH
  )
  const y = hotZoneBounds.y + hotZoneBounds.height + MENU_GAP

  win.setBounds({ x, y, width: MENU_WIDTH, height: MENU_HEIGHT })

  loadPage(win, 'menu')
  return win
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}
