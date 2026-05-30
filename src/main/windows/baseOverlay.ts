import { BrowserWindow, Display, type BrowserWindowConstructorOptions } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'

const PRELOAD_PATH = join(__dirname, '../preload/index.js')

export function getOverlayOptions(
  extra: Partial<BrowserWindowConstructorOptions> = {},
  opts: { acrylic?: boolean } = {}
): BrowserWindowConstructorOptions {
  const base: BrowserWindowConstructorOptions = {
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    focusable: false,
    hasShadow: false,
    webPreferences: {
      preload: PRELOAD_PATH,
      sandbox: false,
      contextIsolation: true
    }
  }

  if (opts.acrylic) {
    // Acrylic panels (menu/keyboard): keep the window non-transparent so Windows
    // can apply native rounded corners and clip the acrylic material to them.
    base.backgroundMaterial = 'acrylic'
    base.roundedCorners = true
    base.backgroundColor = '#00000000'
  } else {
    // The hot zone must stay fully transparent (no acrylic block).
    base.transparent = true
    base.roundedCorners = false
  }

  return { ...base, ...extra }
}

export function positionOnDisplay(
  win: BrowserWindow,
  display: Display,
  placement: 'top' | 'bottom' | 'fill',
  opts: { width?: number; height?: number; x?: number } = {}
): void {
  const { bounds } = display
  const width = opts.width ?? bounds.width
  const height = opts.height ?? bounds.height
  const x = opts.x ?? bounds.x + Math.round((bounds.width - width) / 2)

  let y: number
  if (placement === 'top') {
    y = bounds.y
  } else if (placement === 'bottom') {
    y = bounds.y + bounds.height - height
  } else {
    y = bounds.y
  }

  win.setBounds({ x, y, width, height })
}

export function loadPage(win: BrowserWindow, name: string): void {
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(`${process.env['ELECTRON_RENDERER_URL']}/${name}.html`)
  } else {
    win.loadFile(join(__dirname, `../renderer/${name}.html`))
  }
}
