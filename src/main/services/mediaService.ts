import { keyboard, Key } from '@nut-tree-fork/nut-js'

keyboard.config.autoDelayMs = 0

export const mediaService = {
  async playPause(): Promise<void> {
    await keyboard.pressKey(Key.AudioPlay)
    await keyboard.releaseKey(Key.AudioPlay)
  },

  async nextTrack(): Promise<void> {
    await keyboard.pressKey(Key.AudioNext)
    await keyboard.releaseKey(Key.AudioNext)
  },

  async prevTrack(): Promise<void> {
    await keyboard.pressKey(Key.AudioPrev)
    await keyboard.releaseKey(Key.AudioPrev)
  }
}
