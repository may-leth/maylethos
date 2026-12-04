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
})
