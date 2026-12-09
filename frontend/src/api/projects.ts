import { request } from './request.ts'

export type ProjectSummary = {
  slug: string
  title: string
  summary: string
  stack: string[]
  thumbnailUrl?: string
}

export async function fetchProjects(signal?: AbortSignal): Promise<ProjectSummary[]> {
  const response = await request('/api/projects', { signal })
  return response.json()
}
