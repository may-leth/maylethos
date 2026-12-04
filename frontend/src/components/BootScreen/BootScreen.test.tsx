import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { wakeUpApi } from '../../api/wakeUpApi.ts'
import BootScreen from './BootScreen.tsx'

vi.mock('../../api/wakeUpApi.ts')

describe('BootScreen', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.mocked(wakeUpApi).mockResolvedValue(undefined)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.resetAllMocks()
  })

  it('shows_the_boot_progress', () => {
    render(<BootScreen onFinish={vi.fn()} />)

    expect(screen.getByRole('progressbar', { name: 'Iniciando MaylethOS XP' })).toBeInTheDocument()
  })

  it('finishes_after_the_minimum_duration_when_the_api_is_awake', async () => {
    const onFinish = vi.fn()
    render(<BootScreen onFinish={onFinish} />)

    await vi.advanceTimersByTimeAsync(1499)
    expect(onFinish).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    expect(onFinish).toHaveBeenCalledOnce()
  })

  it('waits_for_the_api_when_it_takes_longer', async () => {
    vi.mocked(wakeUpApi).mockImplementation(
      () => new Promise<void>((resolve) => setTimeout(resolve, 5000)),
    )
    const onFinish = vi.fn()
    render(<BootScreen onFinish={onFinish} />)

    await vi.advanceTimersByTimeAsync(4999)
    expect(onFinish).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    expect(onFinish).toHaveBeenCalledOnce()
  })

  it('finishes_when_the_api_fails', async () => {
    vi.mocked(wakeUpApi).mockRejectedValue(new Error('API responded with 502'))
    const onFinish = vi.fn()
    render(<BootScreen onFinish={onFinish} />)

    await vi.advanceTimersByTimeAsync(1500)

    expect(onFinish).toHaveBeenCalledOnce()
  })

  it('finishes_immediately_when_skipped', () => {
    const onFinish = vi.fn()
    render(<BootScreen onFinish={onFinish} />)

    fireEvent.click(screen.getByRole('button', { name: 'Entrar sin esperar' }))

    expect(onFinish).toHaveBeenCalledOnce()
  })

  it('cancels_the_wake_up_request_when_closed', () => {
    const { unmount } = render(<BootScreen onFinish={vi.fn()} />)

    unmount()

    const [signal] = vi.mocked(wakeUpApi).mock.calls[0]
    expect(signal.aborted).toBe(true)
  })

  it('does_not_finish_after_being_closed', async () => {
    const onFinish = vi.fn()
    const { unmount } = render(<BootScreen onFinish={onFinish} />)

    unmount()
    await vi.advanceTimersByTimeAsync(1500)

    expect(onFinish).not.toHaveBeenCalled()
  })
})
