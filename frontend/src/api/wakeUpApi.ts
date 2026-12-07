import { request } from './request.ts'

export async function wakeUpApi(signal: AbortSignal): Promise<void> {
  await request('/api/me', { signal })
}
