import { audioContext } from './audioContext.ts'

export type ChatSound = 'message' | 'pling' | 'heartbeat' | 'boom' | 'buzz'

type Tone = {
  type: OscillatorType
  from: number
  to: number
  start: number
  length: number
  volume: number
}

const note = (frequency: number, start: number): Tone => ({
  type: 'sine',
  from: frequency,
  to: frequency,
  start,
  length: 0.12,
  volume: 0.32,
})

const beat = (start: number, volume: number): Tone => ({
  type: 'sine',
  from: 90,
  to: 40,
  start,
  length: 0.18,
  volume,
})

const TONES: Record<Exclude<ChatSound, 'buzz'>, Tone[]> = {
  message: [
    { type: 'sine', from: 784, to: 780, start: 0, length: 0.16, volume: 0.35 },
    { type: 'sine', from: 1175, to: 1170, start: 0.12, length: 0.24, volume: 0.3 },
  ],
  pling: [{ type: 'sine', from: 880, to: 1320, start: 0, length: 0.12, volume: 0.3 }],
  heartbeat: [0, 0.8, 1.6].flatMap((start) => [beat(start, 0.8), beat(start + 0.22, 0.5)]),
  boom: [
    { type: 'sine', from: 150, to: 35, start: 0, length: 0.6, volume: 0.9 },
    { type: 'sawtooth', from: 80, to: 30, start: 0, length: 0.5, volume: 0.25 },
  ],
}

const BUZZ_NOTES = Array.from({ length: 10 }, (_, index) =>
  note(index % 2 === 0 ? 523 : 392, index * 0.075),
)
const HUM_LENGTH = 0.8

function play(tones: Tone[]) {
  const audio = audioContext()
  for (const { type, from, to, start, length, volume } of tones) {
    const at = audio.currentTime + start
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()

    oscillator.type = type
    oscillator.frequency.setValueAtTime(from, at)
    oscillator.frequency.exponentialRampToValueAtTime(to, at + length * 0.85)
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length)

    oscillator.connect(gain).connect(audio.destination)
    oscillator.start(at)
    oscillator.stop(at + length + 0.02)
  }
}

function hum() {
  const audio = audioContext()
  const at = audio.currentTime
  const oscillator = audio.createOscillator()
  const filter = audio.createBiquadFilter()
  const tremolo = audio.createGain()
  const lfo = audio.createOscillator()
  const depth = audio.createGain()
  const output = audio.createGain()

  oscillator.type = 'sawtooth'
  oscillator.frequency.value = 110
  filter.type = 'lowpass'
  filter.frequency.value = 380
  tremolo.gain.value = 0.6
  lfo.frequency.value = 18
  depth.gain.value = 0.4
  output.gain.setValueAtTime(0.0001, at)
  output.gain.exponentialRampToValueAtTime(0.22, at + 0.08)
  output.gain.setValueAtTime(0.22, at + HUM_LENGTH - 0.2)
  output.gain.exponentialRampToValueAtTime(0.0001, at + HUM_LENGTH)

  lfo.connect(depth).connect(tremolo.gain)
  oscillator.connect(filter).connect(tremolo).connect(output).connect(audio.destination)
  for (const source of [oscillator, lfo]) {
    source.start(at)
    source.stop(at + HUM_LENGTH + 0.02)
  }
}

export function playChatSound(sound: ChatSound) {
  if (sound === 'buzz') {
    play(BUZZ_NOTES)
    hum()
  } else {
    play(TONES[sound])
  }
}
