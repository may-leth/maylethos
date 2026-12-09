import { act, render, screen, within } from '@testing-library/react'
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

    render(<ProjectList />)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando proyectos…')
  })

  it('shows_the_projects_with_their_stack', async () => {
    vi.mocked(fetchProjects).mockResolvedValue([PROJECT])

    render(<ProjectList />)

    expect(await screen.findByRole('heading', { name: 'Document Heartbeat' })).toBeInTheDocument()
    expect(screen.getByText('Resumen de prueba')).toBeInTheDocument()
    const stack = within(screen.getByRole('list', { name: 'Tecnologías' }))
    expect(stack.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Java',
      'Spring Boot',
    ])
  })

  it('shows_an_error_when_the_request_fails', async () => {
    vi.mocked(fetchProjects).mockRejectedValue(new Error('API responded with 500'))

    render(<ProjectList />)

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
        <ProjectList />
      </StrictMode>,
    )
    await act(async () => {})

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Cargando proyectos…')
  })
})
