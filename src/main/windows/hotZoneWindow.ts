import { BrowserWindow, Display } from 'electron'
import { getOverlayOptions, positionOnDisplay, loadPage } from './baseOverlay'
import { ZoneConfig } from '../services/configService'

export function createHotZoneWindow(display: Display, config: ZoneConfig): BrowserWindow {
  const win = new BrowserWindow(
    getOverlayOptions({
      width: config.width,
      height: config.height
    })
  )

  win.setAlwaysOnTop(true, 'screen-saver')
  win.setIgnoreMouseEvents(true, { forward: true })

  const x = calculateX(display, config)
  positionOnDisplay(win, display, 'top', {
    width: config.width,
    height: config.height,
    x
  })

  loadPage(win, 'hotzone')
  return win
}

function calculateX(display: Display, config: ZoneConfig): number {
  const { bounds } = display
  const { anchor, offsetPercent, width } = config

  if (anchor === 'left') {
    return bounds.x
  } else if (anchor === 'right') {
    return bounds.x + bounds.width - width
  } else {
    const centerX = bounds.x + Math.round((bounds.width * offsetPercent) / 100)
    return Math.round(centerX - width / 2)
  }
}
