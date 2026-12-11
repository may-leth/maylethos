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

  it('minimizes_with_the_minimize_button', () => {
    const onMinimize = vi.fn()
    render(
      <Window title="Proyectos" onMinimize={onMinimize} onClose={vi.fn()}>
        <p>Contenido</p>
      </Window>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Minimizar' }))

    expect(onMinimize).toHaveBeenCalledOnce()
  })

  it('has_no_minimize_button_without_onminimize', () => {
    render(
      <Window title="Proyectos" onClose={vi.fn()}>
        <p>Contenido</p>
      </Window>,
    )

    expect(screen.queryByRole('button', { name: 'Minimizar' })).not.toBeInTheDocument()
  })

  it('moves_focus_into_the_window_when_it_becomes_active', () => {
    const outside = document.createElement('button')
    document.body.append(outside)
    const { rerender } = render(
      <Window title="Proyectos" active={false} onClose={vi.fn()}>
        <p>Contenido</p>
      </Window>,
    )
    outside.focus()

    rerender(
      <Window title="Proyectos" active onClose={vi.fn()}>
        <p>Contenido</p>
      </Window>,
    )

    expect(screen.getByRole('region', { name: 'Proyectos' })).toHaveFocus()
    outside.remove()
  })

  it('keeps_the_focus_inside_the_window_when_it_becomes_active', () => {
    const { rerender } = render(
      <Window title="Proyectos" active={false} onClose={vi.fn()}>
        <input aria-label="Nombre" />
      </Window>,
    )
    const field = screen.getByRole('textbox', { name: 'Nombre' })
    field.focus()

    rerender(
      <Window title="Proyectos" active onClose={vi.fn()}>
        <input aria-label="Nombre" />
      </Window>,
    )

    expect(field).toHaveFocus()
  })
})
