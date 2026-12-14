import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchProject, fetchProjects, type ProjectDetail, type ProjectSummary } from './projects.ts'

const API_URL = import.meta.env.VITE_API_URL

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
    expect(fetchMock).toHaveBeenCalledWith(`${API_URL}/api/projects`, {
      signal,
      headers: { 'Accept-Language': 'es' },
    })
  })
})

describe('fetchProject', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns_the_project_detail_from_the_api', async () => {
    const project: ProjectDetail = {
      slug: 'document-heartbeat',
      title: 'Document Heartbeat',
      summary: 'Resumen de prueba',
      stack: ['Java'],
      problem: 'Problema de prueba',
      decisions: ['Decisión de prueba'],
      outcome: 'Resultado de prueba',
      repositoryUrl: 'https://github.com/may-leth/doc-heartbeat',
      videos: [],
    }
    const fetchMock = vi.fn().mockResolvedValue(Response.json(project))
    vi.stubGlobal('fetch', fetchMock)
    const signal = new AbortController().signal

    const result = await fetchProject('document-heartbeat', signal)

    expect(result).toEqual(project)
    expect(fetchMock).toHaveBeenCalledWith(`${API_URL}/api/projects/document-heartbeat`, {
      signal,
      headers: { 'Accept-Language': 'es' },
    })
  })

  it('escapes_the_slug_in_the_url', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({}))
    vi.stubGlobal('fetch', fetchMock)

    await fetchProject('../me')

    expect(fetchMock).toHaveBeenCalledWith(`${API_URL}/api/projects/..%2Fme`, {
      signal: undefined,
      headers: { 'Accept-Language': 'es' },
    })
  })
})
