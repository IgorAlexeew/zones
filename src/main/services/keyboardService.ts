import { keyboard, Key } from '@nut-tree-fork/nut-js'
import { isUnicodeInputAvailable, sendKeyCombo, sendUnicodeText } from './unicodeInput'

keyboard.config.autoDelayMs = 0

const VK_CONTROL = 0x11
const VK_ALT = 0x12
const VK_SHIFT = 0x10

// Maps Cyrillic letters to the Latin key in the same physical position, so that
// shortcuts (Ctrl+C, Ctrl+V, ...) fire the expected virtual key on RU layout.
const CYR_TO_LAT: Record<string, string> = {
  й: 'q', ц: 'w', у: 'e', к: 'r', е: 't', н: 'y', г: 'u', ш: 'i', щ: 'o', з: 'p',
  х: '[', ъ: ']', ф: 'a', ы: 's', в: 'd', а: 'f', п: 'g', р: 'h', о: 'j', л: 'k',
  д: 'l', ж: ';', э: "'", я: 'z', ч: 'x', с: 'c', м: 'v', и: 'b', т: 'n', ь: 'm',
  б: ',', ю: '.', ё: '`'
}

const PUNCT_VK: Record<string, number> = {
  ';': 0xba, '=': 0xbb, ',': 0xbc, '-': 0xbd, '.': 0xbe, '/': 0xbf,
  '`': 0xc0, '[': 0xdb, '\\': 0xdc, ']': 0xdd, "'": 0xde
}

// Virtual-key codes for special keys used in combinations.
const SPECIAL_VK: Record<string, number> = {
  Backspace: 0x08, Delete: 0x2e, Enter: 0x0d, Tab: 0x09, Escape: 0x1b, Space: 0x20,
  ArrowLeft: 0x25, ArrowUp: 0x26, ArrowRight: 0x27, ArrowDown: 0x28,
  Home: 0x24, End: 0x23, PageUp: 0x21, PageDown: 0x22,
  F1: 0x70, F2: 0x71, F3: 0x72, F4: 0x73, F5: 0x74, F6: 0x75,
  F7: 0x76, F8: 0x77, F9: 0x78, F10: 0x79, F11: 0x7a, F12: 0x7b
}

function valueToVk(value: string): number | null {
  if (SPECIAL_VK[value] !== undefined) return SPECIAL_VK[value]
  let v = value.toLowerCase()
  if (CYR_TO_LAT[v]) v = CYR_TO_LAT[v]
  if (/^[a-z]$/.test(v)) return v.toUpperCase().charCodeAt(0)
  if (/^[0-9]$/.test(v)) return v.charCodeAt(0)
  if (PUNCT_VK[v] !== undefined) return PUNCT_VK[v]
  return null
}

interface ComboPayload {
  ctrl: boolean
  alt: boolean
  shift: boolean
  value: string
}

const SPECIAL_KEY_MAP: Record<string, Key> = {
  Backspace: Key.Backspace,
  Delete: Key.Delete,
  Enter: Key.Return,
  Tab: Key.Tab,
  Escape: Key.Escape,
  Space: Key.Space,
  ArrowLeft: Key.Left,
  ArrowRight: Key.Right,
  ArrowUp: Key.Up,
  ArrowDown: Key.Down,
  Home: Key.Home,
  End: Key.End,
  PageUp: Key.PageUp,
  PageDown: Key.PageDown,
  CapsLock: Key.CapsLock,
  Shift: Key.LeftShift,
  Control: Key.LeftControl,
  Alt: Key.LeftAlt,
  Meta: Key.LeftSuper,
  F1: Key.F1,
  F2: Key.F2,
  F3: Key.F3,
  F4: Key.F4,
  F5: Key.F5,
  F6: Key.F6,
  F7: Key.F7,
  F8: Key.F8,
  F9: Key.F9,
  F10: Key.F10,
  F11: Key.F11,
  F12: Key.F12
}

export const keyboardService = {
  async typeChar(char: string): Promise<void> {
    // Prefer layout-independent Unicode injection; fall back to nut.js.
    if (isUnicodeInputAvailable() && sendUnicodeText(char)) return
    await keyboard.type(char)
  },

  async pressSpecialKey(keyName: string): Promise<void> {
    const key = SPECIAL_KEY_MAP[keyName]
    if (key !== undefined) {
      await keyboard.pressKey(key)
      await keyboard.releaseKey(key)
    }
  },

  async pressCombo({ ctrl, alt, shift, value }: ComboPayload): Promise<void> {
    const vk = valueToVk(value)
    if (vk === null) return

    const mods: number[] = []
    if (ctrl) mods.push(VK_CONTROL)
    if (alt) mods.push(VK_ALT)
    if (shift) mods.push(VK_SHIFT)

    if (isUnicodeInputAvailable() && sendKeyCombo(mods, vk)) return

    // Fallback via nut.js (layout-dependent).
    const nutMods = [
      ctrl ? Key.LeftControl : null,
      alt ? Key.LeftAlt : null,
      shift ? Key.LeftShift : null
    ].filter((k): k is Key => k !== null)
    const mainKey = SPECIAL_KEY_MAP[value]
    if (mainKey === undefined) return
    for (const m of nutMods) await keyboard.pressKey(m)
    await keyboard.pressKey(mainKey)
    await keyboard.releaseKey(mainKey)
    for (const m of [...nutMods].reverse()) await keyboard.releaseKey(m)
  }
}
