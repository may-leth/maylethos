import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useWindowManager } from './useWindowManager.ts'

type Id = 'projects' | 'contact' | 'terminal'

function renderManager(...ids: Id[]) {
  const { result } = renderHook(() => useWindowManager<Id>())
  for (const id of ids) {
    act(() => result.current.open(id))
  }
  return result
}

describe('useWindowManager', () => {
  it('starts_without_windows', () => {
    const manager = renderManager()

    expect(manager.current.windows).toEqual([])
    expect(manager.current.active).toBeUndefined()
  })

  it('opens_windows_in_cascade_with_the_last_one_on_top', () => {
    const manager = renderManager('projects', 'contact')

    expect(manager.current.windows).toEqual([
      { id: 'projects', minimized: false, cascade: 0 },
      { id: 'contact', minimized: false, cascade: 1 },
    ])
    expect(manager.current.active).toBe('contact')
  })

  it('brings_a_window_to_the_front_keeping_its_place_in_the_cascade', () => {
    const manager = renderManager('projects', 'contact')

    act(() => manager.current.focus('projects'))

    expect(manager.current.windows).toEqual([
      { id: 'contact', minimized: false, cascade: 1 },
      { id: 'projects', minimized: false, cascade: 0 },
    ])
    expect(manager.current.active).toBe('projects')
  })

  it('keeps_the_same_state_when_focusing_the_active_window', () => {
    const manager = renderManager('projects')
    const before = manager.current.windows

    act(() => manager.current.focus('projects'))

    expect(manager.current.windows).toBe(before)
  })

  it('activates_the_next_window_when_minimizing_the_active_one', () => {
    const manager = renderManager('projects', 'contact')

    act(() => manager.current.minimize('contact'))

    expect(manager.current.windows[1]).toEqual({ id: 'contact', minimized: true, cascade: 1 })
    expect(manager.current.active).toBe('projects')
  })

  it('has_no_active_window_when_all_are_minimized', () => {
    const manager = renderManager('projects')

    act(() => manager.current.minimize('projects'))

    expect(manager.current.active).toBeUndefined()
  })

  it('restores_a_minimized_window_when_opened_again', () => {
    const manager = renderManager('projects', 'contact')
    act(() => manager.current.minimize('contact'))

    act(() => manager.current.open('contact'))

    expect(manager.current.active).toBe('contact')
    expect(manager.current.windows.at(-1)).toEqual({ id: 'contact', minimized: false, cascade: 1 })
  })

  it('closes_a_window', () => {
    const manager = renderManager('projects', 'contact')

    act(() => manager.current.close('contact'))

    expect(manager.current.windows).toEqual([{ id: 'projects', minimized: false, cascade: 0 }])
    expect(manager.current.active).toBe('projects')
  })

  it('minimizes_the_active_window_when_toggled', () => {
    const manager = renderManager('projects', 'contact')

    act(() => manager.current.toggle('contact'))

    expect(manager.current.active).toBe('projects')
  })

  it('brings_another_window_to_the_front_when_toggled', () => {
    const manager = renderManager('projects', 'contact')

    act(() => manager.current.toggle('projects'))

    expect(manager.current.active).toBe('projects')
  })

  it('restores_a_minimized_window_when_toggled', () => {
    const manager = renderManager('projects')
    act(() => manager.current.minimize('projects'))

    act(() => manager.current.toggle('projects'))

    expect(manager.current.active).toBe('projects')
  })
})
