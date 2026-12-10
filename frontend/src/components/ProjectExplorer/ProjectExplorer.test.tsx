import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  fetchProject,
  fetchProjects,
  type ProjectDetail,
  type ProjectSummary,
} from '../../api/projects.ts'
import ProjectExplorer from './ProjectExplorer.tsx'

vi.mock('../../api/projects.ts')

const SUMMARY: ProjectSummary = {
  slug: 'document-heartbeat',
  title: 'Document Heartbeat',
  summary: 'Resumen de prueba',
  stack: ['Java'],
}

const DETAIL: ProjectDetail = {
  ...SUMMARY,
  problem: 'Problema de prueba',
  decisions: ['Decisión de prueba'],
  outcome: 'Resultado de prueba',
  repositoryUrl: 'https://github.com/example/doc-heartbeat',
  videos: [],
}

const address = () => screen.getByLabelText('Dirección')
const back = () => screen.getByRole('button', { name: 'Atrás' })

async function openFolder() {
  fireEvent.click(await screen.findByRole('button', { name: 'Document Heartbeat' }))
  await screen.findByRole('heading', { name: 'Document Heartbeat', level: 3 })
}

describe('ProjectExplorer', () => {
  afterEach(() => {
    vi.resetAllMocks()
  })

  it('starts_on_the_project_list', async () => {
    vi.mocked(fetchProjects).mockResolvedValue([SUMMARY])

    render(<ProjectExplorer />)

    expect(await screen.findByRole('button', { name: 'Document Heartbeat' })).toBeVisible()
    expect(address()).toHaveValue('C:\\Proyectos\\')
    expect(back()).toBeDisabled()
  })

  it('opens_a_project_from_its_folder', async () => {
    vi.mocked(fetchProjects).mockResolvedValue([SUMMARY])
    vi.mocked(fetchProject).mockResolvedValue(DETAIL)
    render(<ProjectExplorer />)

    await openFolder()

    expect(fetchProject).toHaveBeenCalledWith('document-heartbeat', expect.any(AbortSignal))
    expect(address()).toHaveValue('C:\\Proyectos\\document-heartbeat')
    expect(back()).toBeEnabled()
    expect(screen.queryByRole('button', { name: 'Document Heartbeat' })).not.toBeInTheDocument()
  })

  it('goes_back_to_the_folder_it_came_from', async () => {
    vi.mocked(fetchProjects).mockResolvedValue([SUMMARY])
    vi.mocked(fetchProject).mockResolvedValue(DETAIL)
    render(<ProjectExplorer />)
    await openFolder()

    fireEvent.click(back())

    expect(screen.getByRole('button', { name: 'Document Heartbeat' })).toHaveFocus()
    expect(address()).toHaveValue('C:\\Proyectos\\')
    expect(fetchProjects).toHaveBeenCalledOnce()
  })
})
