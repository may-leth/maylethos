import { afterEach, describe, expect, it, vi } from 'vitest'
import { JOKES, pickJoke } from './jokes.ts'

describe('pickJoke', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it.each([
    [0, 0],
    [0.5, 7],
    [0.99, JOKES.length - 1],
  ])('picks_a_joke_for_random_%s', (randomValue, index) => {
    expect(pickJoke(() => randomValue)).toBe(JOKES[index])
  })

  it('uses_math_random_by_default', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)

    expect(pickJoke()).toBe(JOKES[0])
  })
})
