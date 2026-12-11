import { ApiError, request } from './request.ts'

export type BuzzResult = 'sent' | 'rate-limited'

export async function sendBuzz(): Promise<BuzzResult> {
  try {
    await request('/api/buzz', { method: 'POST' })
    return 'sent'
  } catch (error) {
    if (error instanceof ApiError && error.response.status === 429) {
      return 'rate-limited'
    }
    throw error
  }
}
