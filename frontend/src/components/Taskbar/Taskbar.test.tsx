import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Taskbar from './Taskbar.tsx'

function renderTaskbar(muted: boolean, onToggleMute = vi.fn()) {
  render(
    <Taskbar windows={[]} muted={muted} onSelectWindow={vi.fn()} onToggleMute={onToggleMute} />,
  )
}

describe('Taskbar', () => {
  it('offers_to_mute_when_the_sound_is_on', () => {
    renderTaskbar(false)

    expect(screen.getByRole('button', { name: 'Silenciar sonido' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('offers_to_unmute_when_the_sound_is_off', () => {
    renderTaskbar(true)

    expect(screen.getByRole('button', { name: 'Activar sonido' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('toggles_the_sound_when_clicked', () => {
    const onToggleMute = vi.fn()
    renderTaskbar(false, onToggleMute)

    fireEvent.click(screen.getByRole('button', { name: 'Silenciar sonido' }))

    expect(onToggleMute).toHaveBeenCalledOnce()
  })
})
