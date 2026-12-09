import { beforeEach, describe, expect, it, vi } from 'vitest'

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
      Q: audioParam(),
    })),
    createGain: vi.fn(() => ({ ...audioNode(), gain: audioParam() })),
  }
}

describe('playQuack', () => {
  let audio: ReturnType<typeof fakeAudioContext>
  let AudioContextMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    vi.resetModules()
    audio = fakeAudioContext()
    AudioContextMock = vi.fn(function () {
      return audio
    })
    vi.stubGlobal('AudioContext', AudioContextMock)
  })

  async function playQuack() {
    const quack = await import('./quack.ts')
    quack.playQuack()
    return quack
  }

  it('plays_two_quacks_in_a_row', async () => {
    await playQuack()

    const oscillators = audio.createOscillator.mock.results.map((result) => result.value)
    expect(oscillators).toHaveLength(2)
    expect(oscillators[0].start).toHaveBeenCalledWith(1)
    expect(oscillators[1].start).toHaveBeenCalledWith(1.25)
  })

  it('sends_each_quack_to_the_speakers', async () => {
    await playQuack()

    for (const { value: gain } of audio.createGain.mock.results) {
      expect(gain.connect).toHaveBeenCalledWith(audio.destination)
    }
  })

  it('reuses_the_audio_context', async () => {
    const quack = await playQuack()

    quack.playQuack()

    expect(AudioContextMock).toHaveBeenCalledOnce()
    expect(audio.createOscillator).toHaveBeenCalledTimes(4)
  })
})
