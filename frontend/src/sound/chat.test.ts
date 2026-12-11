import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ChatSound } from './chat.ts'

function audioParam() {
  return { value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }
}

function audioNode() {
  return { connect: vi.fn((next: unknown) => next) }
}

function fakeAudioContext() {
  return {
    currentTime: 1,
    destination: {},
    createOscillator: vi.fn(() => ({
      ...audioNode(),
      type: '',
      frequency: audioParam(),
      start: vi.fn(),
      stop: vi.fn(),
    })),
    createBiquadFilter: vi.fn(() => ({
      ...audioNode(),
      type: '',
      frequency: audioParam(),
    })),
    createGain: vi.fn(() => ({ ...audioNode(), gain: audioParam() })),
  }
}

describe('playChatSound', () => {
  let audio: ReturnType<typeof fakeAudioContext>

  beforeEach(() => {
    vi.resetModules()
    audio = fakeAudioContext()
    vi.stubGlobal(
      'AudioContext',
      vi.fn(function () {
        return audio
      }),
    )
  })

  async function play(sound: ChatSound) {
    const { playChatSound } = await import('./chat.ts')
    playChatSound(sound)
  }

  it.each<[ChatSound, number]>([
    ['message', 2],
    ['pling', 1],
    ['heartbeat', 6],
    ['boom', 2],
    ['buzz', 12],
  ])('plays_the_%s_sound_with_%i_oscillators', async (sound, oscillators) => {
    await play(sound)

    expect(audio.createOscillator).toHaveBeenCalledTimes(oscillators)
    for (const { value: oscillator } of audio.createOscillator.mock.results) {
      expect(oscillator.start).toHaveBeenCalledOnce()
    }
  })

  it('plays_the_buzz_as_alternating_high_and_low_notes', async () => {
    await play('buzz')

    const frequencies = audio.createOscillator.mock.results
      .slice(0, 4)
      .map(({ value }) => value.frequency.setValueAtTime.mock.calls[0][0])
    expect(frequencies).toEqual([523, 392, 523, 392])
  })

  it('sends_the_sound_to_the_speakers', async () => {
    await play('message')

    for (const { value: gain } of audio.createGain.mock.results) {
      expect(gain.connect).toHaveBeenCalledWith(audio.destination)
    }
  })
})
