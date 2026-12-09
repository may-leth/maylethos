const QUACK_OFFSETS = [0, 0.25]

let context: AudioContext | undefined

function audioContext() {
  context ??= new AudioContext()
  return context
}

export function playQuack() {
  const audio = audioContext()
  for (const offset of QUACK_OFFSETS) {
    const start = audio.currentTime + offset
    const oscillator = audio.createOscillator()
    const filter = audio.createBiquadFilter()
    const gain = audio.createGain()

    oscillator.type = 'sawtooth'
    oscillator.frequency.setValueAtTime(620, start)
    oscillator.frequency.exponentialRampToValueAtTime(320, start + 0.17)
    filter.type = 'bandpass'
    filter.frequency.value = 1100
    filter.Q.value = 3
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(0.5, start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18)

    oscillator.connect(filter).connect(gain).connect(audio.destination)
    oscillator.start(start)
    oscillator.stop(start + 0.2)
  }
}
