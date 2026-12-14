import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import LanguageProvider from '../../i18n/LanguageProvider.tsx'
import Taskbar, { type TaskbarWindow } from './Taskbar.tsx'

type Id = 'projects' | 'contact'

const WINDOWS: TaskbarWindow<Id>[] = [
  { id: 'projects', title: 'Proyectos', icon: null, active: false },
  { id: 'contact', title: 'Contacta conmigo', icon: null, active: true },
]

function renderTaskbar({
  windows = [] as TaskbarWindow<Id>[],
  muted = false,
  onSelectWindow = vi.fn(),
  onToggleMute = vi.fn(),
} = {}) {
  render(
    <Taskbar
      windows={windows}
      muted={muted}
      onSelectWindow={onSelectWindow}
      onToggleMute={onToggleMute}
    />,
  )
}

const openWindows = () => within(screen.getByRole('group', { name: 'Ventanas abiertas' }))

describe('Taskbar', () => {
  it('offers_to_mute_when_the_sound_is_on', () => {
    renderTaskbar()

    expect(screen.getByRole('button', { name: 'Silenciar sonido' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('offers_to_unmute_when_the_sound_is_off', () => {
    renderTaskbar({ muted: true })

    expect(screen.getByRole('button', { name: 'Activar sonido' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('toggles_the_sound_when_clicked', () => {
    const onToggleMute = vi.fn()
    renderTaskbar({ onToggleMute })

    fireEvent.click(screen.getByRole('button', { name: 'Silenciar sonido' }))

    expect(onToggleMute).toHaveBeenCalledOnce()
  })

  it('shows_a_button_per_open_window_with_the_active_one_pressed', () => {
    renderTaskbar({ windows: WINDOWS })

    expect(openWindows().getByRole('button', { name: 'Proyectos' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(openWindows().getByRole('button', { name: 'Contacta conmigo' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('selects_a_window_when_its_button_is_clicked', () => {
    const onSelectWindow = vi.fn()
    renderTaskbar({ windows: WINDOWS, onSelectWindow })

    fireEvent.click(openWindows().getByRole('button', { name: 'Proyectos' }))

    expect(onSelectWindow).toHaveBeenCalledWith('projects')
  })

  it('shows_the_current_language', () => {
    renderTaskbar()

    expect(screen.getByRole('button', { name: 'Idioma: ES. Cambiar a inglés' })).toHaveTextContent(
      'ES',
    )
  })

  it('switches_the_language', () => {
    localStorage.setItem('maylethos:language', 'es')
    render(
      <LanguageProvider>
        <Taskbar windows={[]} muted={false} onSelectWindow={vi.fn()} onToggleMute={vi.fn()} />
      </LanguageProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: /Cambiar a inglés/ }))

    expect(
      screen.getByRole('button', { name: 'Language: EN. Switch to Spanish' }),
    ).toHaveTextContent('EN')
    localStorage.clear()
  })
})
