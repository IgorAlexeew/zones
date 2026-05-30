import { screen, Display, BrowserWindow } from 'electron'
import { createHotZoneWindow } from './windows/hotZoneWindow'
import { createMenuWindow } from './windows/menuWindow'
import { createKeyboardWindow } from './windows/keyboardWindow'
import { configService } from './services/configService'

interface DisplayWindows {
  hotZone: BrowserWindow
  menu: BrowserWindow | null
  menuShown: boolean
  keyboard: BrowserWindow | null
}

const FADE_STEPS = 8
const FADE_STEP_MS = 16

// Floating keyboard defaults and minimum size constraints.
const DEFAULT_KEYBOARD_HEIGHT = 280
const FLOAT_DEFAULT_WIDTH = 820
const FLOAT_DEFAULT_HEIGHT = 300
const FLOAT_MIN_WIDTH = 360
const FLOAT_MIN_HEIGHT = 160

function fadeWindow(win: BrowserWindow, from: number, to: number, done?: () => void): void {
  win.setOpacity(from)
  let step = 0
  const timer = setInterval(() => {
    if (win.isDestroyed()) {
      clearInterval(timer)
      return
    }
    step++
    const value = from + (to - from) * (step / FADE_STEPS)
    win.setOpacity(value)
    if (step >= FADE_STEPS) {
      clearInterval(timer)
      win.setOpacity(to)
      done?.()
    }
  }, FADE_STEP_MS)
}

const displayMap = new Map<number, DisplayWindows>()
let enabled = true
let pollTimer: ReturnType<typeof setInterval> | null = null
let dragTimer: ReturnType<typeof setInterval> | null = null

const DRAG_INTERVAL_MS = 16

// Cursor polling interval and extra hit margin (the visual zone is thin, so we
// widen the activation area vertically to make it easy to reach).
const POLL_INTERVAL_MS = 100
const HOVER_MARGIN = 10

function pointInRect(
  x: number,
  y: number,
  rect: Electron.Rectangle,
  marginBottom = 0
): boolean {
  return (
    x >= rect.x &&
    x <= rect.x + rect.width &&
    y >= rect.y &&
    y <= rect.y + rect.height + marginBottom
  )
}

export const windowManager = {
  init(): void {
    const displays = screen.getAllDisplays()
    for (const display of displays) {
      this.createForDisplay(display)
    }

    screen.on('display-added', (_, display) => {
      if (enabled) this.createForDisplay(display)
    })

    screen.on('display-removed', (_, display) => {
      this.destroyForDisplay(display.id)
    })

    screen.on('display-metrics-changed', (_, display) => {
      this.destroyForDisplay(display.id)
      if (enabled) this.createForDisplay(display)
    })

    this.startPolling()
  },

  startPolling(): void {
    if (pollTimer) return
    pollTimer = setInterval(() => this.pollCursor(), POLL_INTERVAL_MS)
  },

  stopPolling(): void {
    if (!pollTimer) return
    clearInterval(pollTimer)
    pollTimer = null
  },

  pollCursor(): void {
    if (!enabled) return
    const pt = screen.getCursorScreenPoint()

    for (const [displayId, entry] of displayMap) {
      if (entry.hotZone.isDestroyed()) continue

      const zoneBounds = entry.hotZone.getBounds()
      const overZone = pointInRect(pt.x, pt.y, zoneBounds, HOVER_MARGIN)

      const overMenu =
        entry.menuShown &&
        !!entry.menu &&
        !entry.menu.isDestroyed() &&
        pointInRect(pt.x, pt.y, entry.menu.getBounds())

      if (overZone || overMenu) {
        if (!entry.menuShown) this.showMenu(displayId)
      } else if (entry.menuShown) {
        this.hideMenu(displayId)
      }
    }
  },

  createForDisplay(display: Display): void {
    if (displayMap.has(display.id)) return

    const config = configService.getZone(display.id)
    const hotZone = createHotZoneWindow(display, config)

    displayMap.set(display.id, { hotZone, menu: null, menuShown: false, keyboard: null })
  },

  destroyForDisplay(displayId: number): void {
    const entry = displayMap.get(displayId)
    if (!entry) return

    if (!entry.hotZone.isDestroyed()) entry.hotZone.destroy()
    if (entry.menu && !entry.menu.isDestroyed()) entry.menu.destroy()
    if (entry.keyboard && !entry.keyboard.isDestroyed()) entry.keyboard.destroy()

    displayMap.delete(displayId)
  },

  showMenu(displayId: number): void {
    const entry = displayMap.get(displayId)
    if (!entry) return

    const display = screen.getAllDisplays().find((d) => d.id === displayId)
    if (!display) return

    if (!entry.menu || entry.menu.isDestroyed()) {
      const config = configService.getZone(displayId)
      const hotZoneBounds = entry.hotZone.getBounds()
      entry.menu = createMenuWindow(display, config, hotZoneBounds)
    }

    if (entry.menuShown) return
    entry.menuShown = true

    entry.menu.setOpacity(0)
    entry.menu.show()
    entry.menu.focus()
    fadeWindow(entry.menu, 0, 1)
  },

  hideMenu(displayId: number): void {
    const entry = displayMap.get(displayId)
    if (!entry?.menu || entry.menu.isDestroyed()) return
    if (!entry.menuShown) return
    entry.menuShown = false

    const menu = entry.menu
    fadeWindow(menu, 1, 0, () => {
      if (!menu.isDestroyed() && !entry.menuShown) menu.hide()
    })
  },

  showKeyboard(displayId: number): void {
    const entry = displayMap.get(displayId)
    if (!entry) return

    const display = screen.getAllDisplays().find((d) => d.id === displayId)
    if (!display) return

    if (!entry.keyboard || entry.keyboard.isDestroyed()) {
      const kb = createKeyboardWindow(display)
      entry.keyboard = kb
    }

    entry.keyboard.showInactive()
  },

  hideKeyboard(displayId: number): void {
    const entry = displayMap.get(displayId)
    if (!entry?.keyboard || entry.keyboard.isDestroyed()) return
    entry.keyboard.hide()
  },

  setKeyboardFloating(win: BrowserWindow, floating: boolean): void {
    if (win.isDestroyed()) return
    const b = win.getBounds()
    const display = screen.getDisplayNearestPoint({
      x: b.x + Math.round(b.width / 2),
      y: b.y + Math.round(b.height / 2)
    })
    const area = display.workArea

    if (floating) {
      const width = Math.min(FLOAT_DEFAULT_WIDTH, area.width)
      const height = Math.min(FLOAT_DEFAULT_HEIGHT, area.height)
      win.setBounds({
        x: area.x + Math.round((area.width - width) / 2),
        y: area.y + area.height - height - 48,
        width,
        height
      })
    } else {
      const height = configService.getZone(display.id).keyboardHeight ?? DEFAULT_KEYBOARD_HEIGHT
      win.setBounds({ x: area.x, y: area.y + area.height - height, width: area.width, height })
    }
  },

  startKeyboardDrag(win: BrowserWindow, mode: 'move' | 'resize'): void {
    this.endKeyboardDrag()
    if (win.isDestroyed()) return

    // Track the cursor in DIP (matches setBounds) and derive the new bounds from
    // the start offset each tick, so there is no drift or DPI mismatch.
    const startCursor = screen.getCursorScreenPoint()
    const startBounds = win.getBounds()

    const timer = setInterval(() => {
      if (win.isDestroyed()) {
        this.endKeyboardDrag()
        return
      }
      const c = screen.getCursorScreenPoint()
      const dx = c.x - startCursor.x
      const dy = c.y - startCursor.y

      if (mode === 'move') {
        win.setBounds({
          x: startBounds.x + dx,
          y: startBounds.y + dy,
          width: startBounds.width,
          height: startBounds.height
        })
      } else {
        win.setBounds({
          x: startBounds.x,
          y: startBounds.y,
          width: Math.max(FLOAT_MIN_WIDTH, startBounds.width + dx),
          height: Math.max(FLOAT_MIN_HEIGHT, startBounds.height + dy)
        })
      }
    }, DRAG_INTERVAL_MS)

    dragTimer = timer
  },

  endKeyboardDrag(): void {
    if (dragTimer) {
      clearInterval(dragTimer)
      dragTimer = null
    }
  },

  setEnabled(value: boolean): void {
    enabled = value
    if (!value) {
      this.stopPolling()
      for (const [id] of displayMap) {
        this.destroyForDisplay(id)
      }
    } else {
      const displays = screen.getAllDisplays()
      for (const display of displays) {
        this.createForDisplay(display)
      }
      this.startPolling()
    }
  },

  isEnabled(): boolean {
    return enabled
  },

  reloadZoneConfig(displayId: number): void {
    this.destroyForDisplay(displayId)
    const display = screen.getAllDisplays().find((d) => d.id === displayId)
    if (display) this.createForDisplay(display)
  }
}
