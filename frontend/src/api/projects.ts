import { request } from './request.ts'

export type ProjectSummary = {
  slug: string
  title: string
  summary: string
  stack: string[]
  thumbnailUrl?: string
}

export type ProjectVideo = {
  kind: 'demo' | 'walkthrough'
  language: 'es' | 'en'
  title: string
  youtubeId: string
  transcript?: string
}

export type ProjectDetail = ProjectSummary & {
  problem: string
  decisions: string[]
  outcome: string
  repositoryUrl: string
  demoUrl?: string
  screenshots?: string[]
  videos: ProjectVideo[]
}

export async function fetchProjects(signal?: AbortSignal): Promise<ProjectSummary[]> {
  const response = await request('/api/projects', { signal })
  return response.json()
}

export async function fetchProject(slug: string, signal?: AbortSignal): Promise<ProjectDetail> {
  const response = await request(`/api/projects/${encodeURIComponent(slug)}`, { signal })
  return response.json()
}
