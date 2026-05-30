export interface KeyDef {
  label: string
  value: string
  special?: boolean
  wide?: number // flex-grow factor
  fixed?: number // fixed width in px (used to align arrow columns)
}

export type LangCode = 'en' | 'ru'

// Fixed width for the arrow keys so the up arrow lines up exactly above the down arrow.
const ARROW_W = 64

const F_ROW: KeyDef[] = [
  { label: 'F1', value: 'F1', special: true },
  { label: 'F2', value: 'F2', special: true },
  { label: 'F3', value: 'F3', special: true },
  { label: 'F4', value: 'F4', special: true },
  { label: 'F5', value: 'F5', special: true },
  { label: 'F6', value: 'F6', special: true },
  { label: 'F7', value: 'F7', special: true },
  { label: 'F8', value: 'F8', special: true },
  { label: 'F9', value: 'F9', special: true },
  { label: 'F10', value: 'F10', special: true },
  { label: 'F11', value: 'F11', special: true },
  { label: 'F12', value: 'F12', special: true }
]

const EN_ROWS: KeyDef[][] = [
  F_ROW,
  [
    { label: 'Esc', value: 'Escape', special: true },
    { label: '`', value: '`' },
    { label: '1', value: '1' },
    { label: '2', value: '2' },
    { label: '3', value: '3' },
    { label: '4', value: '4' },
    { label: '5', value: '5' },
    { label: '6', value: '6' },
    { label: '7', value: '7' },
    { label: '8', value: '8' },
    { label: '9', value: '9' },
    { label: '0', value: '0' },
    { label: '-', value: '-' },
    { label: '=', value: '=' },
    { label: '⌫', value: 'Backspace', special: true, wide: 2 }
  ],
  [
    { label: 'Tab', value: 'Tab', special: true, wide: 1.5 },
    { label: 'Q', value: 'q' },
    { label: 'W', value: 'w' },
    { label: 'E', value: 'e' },
    { label: 'R', value: 'r' },
    { label: 'T', value: 't' },
    { label: 'Y', value: 'y' },
    { label: 'U', value: 'u' },
    { label: 'I', value: 'i' },
    { label: 'O', value: 'o' },
    { label: 'P', value: 'p' },
    { label: '[', value: '[' },
    { label: ']', value: ']' },
    { label: '\\', value: '\\', wide: 1.5 }
  ],
  [
    { label: 'Caps', value: 'CapsLock', special: true, wide: 1.75 },
    { label: 'A', value: 'a' },
    { label: 'S', value: 's' },
    { label: 'D', value: 'd' },
    { label: 'F', value: 'f' },
    { label: 'G', value: 'g' },
    { label: 'H', value: 'h' },
    { label: 'J', value: 'j' },
    { label: 'K', value: 'k' },
    { label: 'L', value: 'l' },
    { label: ';', value: ';' },
    { label: "'", value: "'" },
    { label: 'Enter', value: 'Enter', special: true, wide: 2.25 }
  ],
  [
    { label: 'Shift', value: 'Shift', special: true, wide: 2.25 },
    { label: 'Z', value: 'z' },
    { label: 'X', value: 'x' },
    { label: 'C', value: 'c' },
    { label: 'V', value: 'v' },
    { label: 'B', value: 'b' },
    { label: 'N', value: 'n' },
    { label: 'M', value: 'm' },
    { label: ',', value: ',' },
    { label: '.', value: '.' },
    { label: '/', value: '/', fixed: ARROW_W },
    { label: '▲', value: 'ArrowUp', special: true, fixed: ARROW_W },
    { label: 'Shift', value: 'Shift', special: true, fixed: ARROW_W }
  ],
  [
    { label: 'EN', value: '__lang__', special: true, wide: 1.5 },
    { label: 'Ctrl', value: 'Control', special: true, wide: 1.5 },
    { label: 'Alt', value: 'Alt', special: true, wide: 1.5 },
    { label: '', value: 'Space', special: true, wide: 7 },
    { label: '◀', value: 'ArrowLeft', special: true, fixed: ARROW_W },
    { label: '▼', value: 'ArrowDown', special: true, fixed: ARROW_W },
    { label: '▶', value: 'ArrowRight', special: true, fixed: ARROW_W }
  ]
]

const RU_ROWS: KeyDef[][] = [
  F_ROW,
  [
    { label: 'Esc', value: 'Escape', special: true },
    { label: 'ё', value: 'ё' },
    { label: '1', value: '1' },
    { label: '2', value: '2' },
    { label: '3', value: '3' },
    { label: '4', value: '4' },
    { label: '5', value: '5' },
    { label: '6', value: '6' },
    { label: '7', value: '7' },
    { label: '8', value: '8' },
    { label: '9', value: '9' },
    { label: '0', value: '0' },
    { label: '-', value: '-' },
    { label: '=', value: '=' },
    { label: '⌫', value: 'Backspace', special: true, wide: 2 }
  ],
  [
    { label: 'Tab', value: 'Tab', special: true, wide: 1.5 },
    { label: 'Й', value: 'й' },
    { label: 'Ц', value: 'ц' },
    { label: 'У', value: 'у' },
    { label: 'К', value: 'к' },
    { label: 'Е', value: 'е' },
    { label: 'Н', value: 'н' },
    { label: 'Г', value: 'г' },
    { label: 'Ш', value: 'ш' },
    { label: 'Щ', value: 'щ' },
    { label: 'З', value: 'з' },
    { label: 'Х', value: 'х' },
    { label: 'Ъ', value: 'ъ', wide: 1.5 }
  ],
  [
    { label: 'Caps', value: 'CapsLock', special: true, wide: 1.75 },
    { label: 'Ф', value: 'ф' },
    { label: 'Ы', value: 'ы' },
    { label: 'В', value: 'в' },
    { label: 'А', value: 'а' },
    { label: 'П', value: 'п' },
    { label: 'Р', value: 'р' },
    { label: 'О', value: 'о' },
    { label: 'Л', value: 'л' },
    { label: 'Д', value: 'д' },
    { label: 'Ж', value: 'ж' },
    { label: 'Э', value: 'э' },
    { label: 'Enter', value: 'Enter', special: true, wide: 2.25 }
  ],
  [
    { label: 'Shift', value: 'Shift', special: true, wide: 2.25 },
    { label: 'Я', value: 'я' },
    { label: 'Ч', value: 'ч' },
    { label: 'С', value: 'с' },
    { label: 'М', value: 'м' },
    { label: 'И', value: 'и' },
    { label: 'Т', value: 'т' },
    { label: 'Ь', value: 'ь' },
    { label: 'Б', value: 'б' },
    { label: 'Ю', value: 'ю' },
    { label: '.', value: '.', fixed: ARROW_W },
    { label: '▲', value: 'ArrowUp', special: true, fixed: ARROW_W },
    { label: 'Shift', value: 'Shift', special: true, fixed: ARROW_W }
  ],
  [
    { label: 'RU', value: '__lang__', special: true, wide: 1.5 },
    { label: 'Ctrl', value: 'Control', special: true, wide: 1.5 },
    { label: 'Alt', value: 'Alt', special: true, wide: 1.5 },
    { label: '', value: 'Space', special: true, wide: 7 },
    { label: '◀', value: 'ArrowLeft', special: true, fixed: ARROW_W },
    { label: '▼', value: 'ArrowDown', special: true, fixed: ARROW_W },
    { label: '▶', value: 'ArrowRight', special: true, fixed: ARROW_W }
  ]
]

export const LAYOUTS: Record<LangCode, KeyDef[][]> = {
  en: EN_ROWS,
  ru: RU_ROWS
}
