import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Clock from './Clock.tsx'

describe('Clock', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 4, 9, 5, 59))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows_the_current_time', () => {
    render(<Clock />)

    expect(screen.getByText('09:05')).toBeInTheDocument()
  })

  it('updates_when_the_minute_changes', async () => {
    render(<Clock />)

    await act(() => vi.advanceTimersByTimeAsync(1000))

    expect(screen.getByText('09:06')).toBeInTheDocument()
  })

  it('stops_ticking_when_removed', () => {
    const { unmount } = render(<Clock />)

    unmount()

    expect(vi.getTimerCount()).toBe(0)
  })
})
