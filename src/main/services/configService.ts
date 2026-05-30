import Store from 'electron-store'

export interface ZoneConfig {
  targetDisplay: number | null
  anchor: 'left' | 'center' | 'right'
  offsetPercent: number
  width: number
  height: number
  keyboardHeight: number
}

export interface AppConfig {
  zones: Record<string, ZoneConfig>
  accentColor: string
  overlaysEnabled: boolean
  autostart: boolean
}

const defaults: AppConfig = {
  zones: {},
  accentColor: '#6366f1',
  overlaysEnabled: true,
  autostart: false
}

const store = new Store<AppConfig>({ defaults })

export const configService = {
  get<K extends keyof AppConfig>(key: K): AppConfig[K] {
    return store.get(key)
  },

  set<K extends keyof AppConfig>(key: K, value: AppConfig[K]): void {
    store.set(key, value)
  },

  getZone(displayId: number): ZoneConfig {
    const zones = store.get('zones') as Record<string, ZoneConfig>
    return (
      zones[String(displayId)] ?? {
        targetDisplay: displayId,
        anchor: 'center',
        offsetPercent: 50,
        width: 300,
        height: 4,
        keyboardHeight: 280
      }
    )
  },

  setZone(displayId: number, config: ZoneConfig): void {
    const zones = store.get('zones') as Record<string, ZoneConfig>
    zones[String(displayId)] = config
    store.set('zones', zones)
  },

  getAll(): AppConfig {
    return store.store
  }
}
