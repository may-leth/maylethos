import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchProjects } from '../../api/projects.ts'
import Desktop from './Desktop.tsx'

vi.mock('../../api/projects.ts')

describe('Desktop', () => {
  afterEach(() => {
    vi.resetAllMocks()
  })

  it('starts_without_open_windows', () => {
    render(<Desktop />)

    expect(screen.queryByRole('region', { name: 'Proyectos' })).not.toBeInTheDocument()
  })

  it('opens_the_projects_window_from_its_icon', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: 'Proyectos' }))

    expect(screen.getByRole('region', { name: 'Proyectos' })).toBeInTheDocument()
  })

  it('closes_the_projects_window', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    fireEvent.click(screen.getByRole('button', { name: 'Proyectos' }))

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(screen.queryByRole('region', { name: 'Proyectos' })).not.toBeInTheDocument()
  })

  it('returns_focus_to_the_icon_after_closing_its_window', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    const icon = screen.getByRole('button', { name: 'Proyectos' })
    icon.focus()
    fireEvent.click(icon)

    fireEvent.keyDown(screen.getByRole('region', { name: 'Proyectos' }), { key: 'Escape' })

    expect(icon).toHaveFocus()
  })

  it('opens_the_contact_window_from_its_icon', () => {
    render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: 'Contacta conmigo' }))

    expect(screen.getByRole('region', { name: 'Contacta conmigo' })).toBeInTheDocument()
  })

  it('shows_one_window_at_a_time', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    fireEvent.click(screen.getByRole('button', { name: 'Proyectos' }))

    fireEvent.click(screen.getByRole('button', { name: 'Contacta conmigo' }))

    expect(screen.queryByRole('region', { name: 'Proyectos' })).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Contacta conmigo' })).toBeInTheDocument()
  })

  it('returns_focus_to_the_last_used_icon_after_switching_windows', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))
    render(<Desktop />)
    const projectsIcon = screen.getByRole('button', { name: 'Proyectos' })
    projectsIcon.focus()
    fireEvent.click(projectsIcon)
    const contactIcon = screen.getByRole('button', { name: 'Contacta conmigo' })
    contactIcon.focus()
    fireEvent.click(contactIcon)

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(contactIcon).toHaveFocus()
  })
})
