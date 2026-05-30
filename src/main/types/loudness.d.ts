declare module 'loudness' {
  function getVolume(): Promise<number>
  function setVolume(level: number): Promise<void>
  function getMuted(): Promise<boolean>
  function setMuted(muted: boolean): Promise<void>
  export { getVolume, setVolume, getMuted, setMuted }
}
