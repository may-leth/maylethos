import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Window from './Window.tsx'

describe('Window', () => {
  it('shows_its_title_and_content_as_a_named_region', () => {
    render(
      <Window title="Proyectos" onClose={vi.fn()}>
        <p>Contenido</p>
      </Window>,
    )

    const region = screen.getByRole('region', { name: 'Proyectos' })
    expect(region).toContainElement(screen.getByText('Contenido'))
  })

  it('closes_with_the_close_button', () => {
    const onClose = vi.fn()
    render(
      <Window title="Proyectos" onClose={onClose}>
        <p>Contenido</p>
      </Window>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(onClose).toHaveBeenCalledOnce()
  })

  it('goes_back_to_the_desktop_with_the_back_button', () => {
    const onClose = vi.fn()
    render(
      <Window title="Proyectos" onClose={onClose}>
        <p>Contenido</p>
      </Window>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Volver al escritorio' }))

    expect(onClose).toHaveBeenCalledOnce()
  })

  it('closes_with_escape', () => {
    const onClose = vi.fn()
    render(
      <Window title="Proyectos" onClose={onClose}>
        <p>Contenido</p>
      </Window>,
    )

    fireEvent.keyDown(screen.getByRole('button', { name: 'Cerrar' }), { key: 'Escape' })

    expect(onClose).toHaveBeenCalledOnce()
  })

  it('ignores_other_keys', () => {
    const onClose = vi.fn()
    render(
      <Window title="Proyectos" onClose={onClose}>
        <p>Contenido</p>
      </Window>,
    )

    fireEvent.keyDown(screen.getByRole('button', { name: 'Cerrar' }), { key: 'Enter' })

    expect(onClose).not.toHaveBeenCalled()
  })

  it('moves_focus_into_the_window_when_opened', () => {
    render(
      <Window title="Proyectos" onClose={vi.fn()}>
        <p>Contenido</p>
      </Window>,
    )

    expect(screen.getByRole('region', { name: 'Proyectos' })).toHaveFocus()
  })

  it('returns_focus_to_the_opener_when_closed', () => {
    const opener = document.createElement('button')
    document.body.append(opener)
    opener.focus()
    const { unmount } = render(
      <Window title="Proyectos" onClose={vi.fn()}>
        <p>Contenido</p>
      </Window>,
    )

    unmount()

    expect(opener).toHaveFocus()
    opener.remove()
  })
})
