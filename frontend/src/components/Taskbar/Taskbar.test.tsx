import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Taskbar from './Taskbar.tsx'

describe('Taskbar', () => {
  it('offers_to_mute_when_the_sound_is_on', () => {
    render(<Taskbar muted={false} onToggleMute={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Silenciar sonido' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('offers_to_unmute_when_the_sound_is_off', () => {
    render(<Taskbar muted onToggleMute={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Activar sonido' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('toggles_the_sound_when_clicked', () => {
    const onToggleMute = vi.fn()
    render(<Taskbar muted={false} onToggleMute={onToggleMute} />)

    fireEvent.click(screen.getByRole('button', { name: 'Silenciar sonido' }))

    expect(onToggleMute).toHaveBeenCalledOnce()
  })
})
