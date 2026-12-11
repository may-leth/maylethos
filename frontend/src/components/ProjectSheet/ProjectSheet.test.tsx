import { act, render, screen, waitFor, within } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchProject, type ProjectDetail } from '../../api/projects.ts'
import ProjectSheet from './ProjectSheet.tsx'

vi.mock('../../api/projects.ts')

const PROJECT: ProjectDetail = {
  slug: 'peephole',
  title: 'Peephole',
  summary: 'Resumen de prueba',
  stack: ['Java', 'Spring Boot'],
  problem: 'Problema de prueba',
  decisions: ['Primera decisión', 'Segunda decisión'],
  outcome: 'Resultado de prueba',
  repositoryUrl: 'https://github.com/example/peephole',
  demoUrl: 'https://peephole.example.com',
  videos: [],
}

describe('ProjectSheet', () => {
  afterEach(() => {
    vi.resetAllMocks()
  })

  it('shows_a_loading_message_while_fetching', () => {
    vi.mocked(fetchProject).mockReturnValue(new Promise(() => {}))

    render(<ProjectSheet slug="peephole" />)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando proyecto…')
    expect(fetchProject).toHaveBeenCalledWith('peephole', expect.any(AbortSignal))
  })

  it('shows_the_project_and_moves_the_focus_to_its_title', async () => {
    vi.mocked(fetchProject).mockResolvedValue(PROJECT)

    render(<ProjectSheet slug="peephole" />)

    const title = await screen.findByRole('heading', { name: 'Peephole', level: 3 })
    await waitFor(() => expect(title).toHaveFocus())
    expect(screen.getByText('Resumen de prueba')).toBeInTheDocument()
    const stack = within(screen.getByRole('list', { name: 'Tecnologías' }))
    expect(stack.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Java',
      'Spring Boot',
    ])
  })

  it.each([
    ['El problema', 'Problema de prueba'],
    ['Mis decisiones', 'Primera decisiónSegunda decisión'],
    ['El resultado', 'Resultado de prueba'],
  ])('shows_the_section_%s', async (heading, text) => {
    vi.mocked(fetchProject).mockResolvedValue(PROJECT)

    render(<ProjectSheet slug="peephole" />)

    const section = (await screen.findByRole('heading', { name: heading })).closest('section')!
    expect(section).toHaveTextContent(`${heading}${text}`)
  })

  it('links_to_the_code_and_the_demo_in_a_new_tab', async () => {
    vi.mocked(fetchProject).mockResolvedValue(PROJECT)

    render(<ProjectSheet slug="peephole" />)

    const tasks = within(await screen.findByRole('complementary', { name: 'Tareas del proyecto' }))
    const code = tasks.getByRole('link', { name: /Ver código en GitHub/ })
    expect(code).toHaveAttribute('href', 'https://github.com/example/peephole')
    expect(code).toHaveAttribute('target', '_blank')
    expect(code).toHaveTextContent('(se abre en otra pestaña)')
    expect(tasks.getByRole('link', { name: /Abrir la demo/ })).toHaveAttribute(
      'href',
      'https://peephole.example.com',
    )
  })

  it('hides_the_demo_link_without_a_demo', async () => {
    vi.mocked(fetchProject).mockResolvedValue({ ...PROJECT, demoUrl: undefined })

    render(<ProjectSheet slug="peephole" />)

    await screen.findByRole('heading', { name: 'Peephole' })
    expect(screen.queryByRole('link', { name: /Abrir la demo/ })).not.toBeInTheDocument()
  })

  it('shows_an_error_when_the_request_fails', async () => {
    vi.mocked(fetchProject).mockRejectedValue(new Error('API responded with 404'))

    render(<ProjectSheet slug="peephole" />)

    expect(await screen.findByRole('alert')).toHaveTextContent('No se ha podido cargar el proyecto')
  })

  it('does_not_show_an_error_for_a_cancelled_request', async () => {
    vi.mocked(fetchProject)
      .mockImplementationOnce(
        (_, signal) =>
          new Promise<ProjectDetail>((_resolve, reject) => {
            signal!.addEventListener('abort', () =>
              reject(new DOMException('Aborted', 'AbortError')),
            )
          }),
      )
      .mockReturnValueOnce(new Promise(() => {}))

    render(
      <StrictMode>
        <ProjectSheet slug="peephole" />
      </StrictMode>,
    )
    await act(async () => {})

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Cargando proyecto…')
  })
})
