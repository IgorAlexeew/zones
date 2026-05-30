import loudness from 'loudness'

export const volumeService = {
  async getVolume(): Promise<number> {
    return loudness.getVolume()
  },

  async setVolume(level: number): Promise<void> {
    const clamped = Math.max(0, Math.min(100, Math.round(level)))
    await loudness.setVolume(clamped)
  },

  async getMuted(): Promise<boolean> {
    return loudness.getMuted()
  },

  async setMuted(muted: boolean): Promise<void> {
    await loudness.setMuted(muted)
  }
}
