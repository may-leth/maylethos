import { act, fireEvent, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchProjects, type ProjectSummary } from '../../api/projects.ts'
import ProjectList from './ProjectList.tsx'

vi.mock('../../api/projects.ts')

const PROJECT: ProjectSummary = {
  slug: 'document-heartbeat',
  title: 'Document Heartbeat',
  summary: 'Resumen de prueba',
  stack: ['Java', 'Spring Boot'],
}

describe('ProjectList', () => {
  afterEach(() => {
    vi.resetAllMocks()
  })

  it('shows_a_loading_message_while_fetching', () => {
    vi.mocked(fetchProjects).mockReturnValue(new Promise(() => {}))

    render(<ProjectList onOpen={vi.fn()} />)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando proyectos…')
  })

  it('shows_each_project_as_a_folder', async () => {
    vi.mocked(fetchProjects).mockResolvedValue([PROJECT])

    render(<ProjectList onOpen={vi.fn()} />)

    expect(await screen.findByRole('button', { name: 'Document Heartbeat' })).toBeInTheDocument()
  })

  it('opens_a_project_when_its_folder_is_clicked', async () => {
    vi.mocked(fetchProjects).mockResolvedValue([PROJECT])
    const onOpen = vi.fn()
    render(<ProjectList onOpen={onOpen} />)

    fireEvent.click(await screen.findByRole('button', { name: 'Document Heartbeat' }))

    expect(onOpen).toHaveBeenCalledWith('document-heartbeat')
  })

  it('shows_an_error_when_the_request_fails', async () => {
    vi.mocked(fetchProjects).mockRejectedValue(new Error('API responded with 500'))

    render(<ProjectList onOpen={vi.fn()} />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se han podido cargar los proyectos',
    )
  })

  it('does_not_show_an_error_for_a_cancelled_request', async () => {
    vi.mocked(fetchProjects)
      .mockImplementationOnce(
        (signal) =>
          new Promise<ProjectSummary[]>((_, reject) => {
            signal!.addEventListener('abort', () =>
              reject(new DOMException('Aborted', 'AbortError')),
            )
          }),
      )
      .mockReturnValueOnce(new Promise(() => {}))

    render(
      <StrictMode>
        <ProjectList onOpen={vi.fn()} />
      </StrictMode>,
    )
    await act(async () => {})

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Cargando proyectos…')
  })
})
