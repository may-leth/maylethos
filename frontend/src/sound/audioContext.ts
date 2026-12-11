let context: AudioContext | undefined

export function audioContext() {
  context ??= new AudioContext()
  return context
}
