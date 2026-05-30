import koffi from 'koffi'

const INPUT_KEYBOARD = 1
const KEYEVENTF_KEYUP = 0x0002
const KEYEVENTF_UNICODE = 0x0004

type SendInputFn = (cInputs: number, pInputs: unknown[], cbSize: number) => number

let sendInput: SendInputFn | null = null
let inputSize = 40

try {
  if (process.platform === 'win32') {
    const KEYBDINPUT = koffi.struct('KEYBDINPUT', {
      wVk: 'uint16',
      wScan: 'uint16',
      dwFlags: 'uint32',
      time: 'uint32',
      dwExtraInfo: 'uintptr'
    })

    // The union must match the size of the largest INPUT member (MOUSEINPUT),
    // otherwise SendInput rejects the cbSize.
    const INPUT_UNION = koffi.union('INPUT_UNION', {
      ki: KEYBDINPUT,
      pad: koffi.array('uint8', 32)
    })

    const INPUT = koffi.struct('INPUT', {
      type: 'uint32',
      u: INPUT_UNION
    })

    inputSize = koffi.sizeof(INPUT)

    const user32 = koffi.load('user32.dll')
    sendInput = user32.func(
      'uint32 __stdcall SendInput(uint32 cInputs, INPUT *pInputs, int cbSize)'
    ) as SendInputFn
  }
} catch (e) {
  console.error('Failed to initialize Unicode input via SendInput:', e)
  sendInput = null
}

export function isUnicodeInputAvailable(): boolean {
  return sendInput !== null
}

/**
 * Injects text as Unicode key events via Win32 SendInput. Layout-independent:
 * works for any character (Latin, Cyrillic, ...) regardless of the active OS
 * keyboard layout. Returns true if all events were sent.
 */
export function sendUnicodeText(text: string): boolean {
  if (!sendInput) return false

  const inputs: unknown[] = []
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i)
    inputs.push({
      type: INPUT_KEYBOARD,
      u: { ki: { wVk: 0, wScan: code, dwFlags: KEYEVENTF_UNICODE, time: 0, dwExtraInfo: 0 } }
    })
    inputs.push({
      type: INPUT_KEYBOARD,
      u: {
        ki: {
          wVk: 0,
          wScan: code,
          dwFlags: KEYEVENTF_UNICODE | KEYEVENTF_KEYUP,
          time: 0,
          dwExtraInfo: 0
        }
      }
    })
  }

  const sent = sendInput(inputs.length, inputs, inputSize)
  return sent === inputs.length
}

function vkEvent(vk: number, keyUp: boolean): unknown {
  return {
    type: INPUT_KEYBOARD,
    u: {
      ki: { wVk: vk, wScan: 0, dwFlags: keyUp ? KEYEVENTF_KEYUP : 0, time: 0, dwExtraInfo: 0 }
    }
  }
}

/**
 * Sends a key chord by virtual-key codes: holds the modifier VKs, taps the main
 * VK, then releases the modifiers. Layout-independent (e.g. Ctrl+C works on any
 * keyboard layout). Returns true if the events were sent.
 */
export function sendKeyCombo(modifierVks: number[], mainVk: number): boolean {
  if (!sendInput) return false

  const inputs: unknown[] = []
  for (const mod of modifierVks) inputs.push(vkEvent(mod, false))
  inputs.push(vkEvent(mainVk, false))
  inputs.push(vkEvent(mainVk, true))
  for (const mod of [...modifierVks].reverse()) inputs.push(vkEvent(mod, true))

  const sent = sendInput(inputs.length, inputs, inputSize)
  return sent === inputs.length
}
