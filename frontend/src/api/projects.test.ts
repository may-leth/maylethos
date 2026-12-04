import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchProjects, type ProjectSummary } from './projects.ts'

describe('fetchProjects', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns_the_projects_from_the_api', async () => {
    const projects: ProjectSummary[] = [
      {
        slug: 'document-heartbeat',
        title: 'Document Heartbeat',
        summary: 'Resumen de prueba',
        stack: ['Java', 'Spring Boot'],
      },
    ]
    const fetchMock = vi.fn().mockResolvedValue(Response.json(projects))
    vi.stubGlobal('fetch', fetchMock)
    const signal = new AbortController().signal

    const result = await fetchProjects(signal)

    expect(result).toEqual(projects)
    expect(fetchMock).toHaveBeenCalledWith(`${import.meta.env.VITE_API_URL}/api/projects`, {
      signal,
    })
  })
})
