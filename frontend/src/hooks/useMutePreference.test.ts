import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useMutePreference } from './useMutePreference.ts'

const STORAGE_KEY = 'maylethos:muted'

describe('useMutePreference', () => {
  afterEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('starts_with_sound_on', () => {
    const { result } = renderHook(() => useMutePreference())

    expect(result.current[0]).toBe(false)
  })

  it('remembers_a_previous_mute', () => {
    localStorage.setItem(STORAGE_KEY, 'true')

    const { result } = renderHook(() => useMutePreference())

    expect(result.current[0]).toBe(true)
  })

  it('saves_the_choice_when_toggled', () => {
    const { result } = renderHook(() => useMutePreference())

    act(() => result.current[1]())

    expect(result.current[0]).toBe(true)
    expect(localStorage.getItem(STORAGE_KEY)).toBe('true')
  })

  it('starts_with_sound_on_when_storage_is_blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage is blocked')
    })

    const { result } = renderHook(() => useMutePreference())

    expect(result.current[0]).toBe(false)
  })

  it('still_toggles_when_storage_is_blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage is blocked')
    })
    const { result } = renderHook(() => useMutePreference())

    act(() => result.current[1]())

    expect(result.current[0]).toBe(true)
  })
})
