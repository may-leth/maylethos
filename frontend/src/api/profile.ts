import { request } from './request.ts'

export type Profile = {
  name: string
  role: string
  stack: string[]
}

export async function fetchProfile(): Promise<Profile> {
  const response = await request('/api/me', {})
  return response.json()
}
