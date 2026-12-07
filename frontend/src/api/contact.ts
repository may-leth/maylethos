import { ApiError, request } from './request.ts'

export type ContactRequest = {
  name: string
  email: string
  subject?: string
  message: string
  website?: string
}

export type ContactResult =
  { status: 'sent' } | { status: 'rate-limited'; retryAfterSeconds: number }

export async function sendContactMessage(contactRequest: ContactRequest): Promise<ContactResult> {
  try {
    await request('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contactRequest),
    })
    return { status: 'sent' }
  } catch (error) {
    if (error instanceof ApiError && error.response.status === 429) {
      return {
        status: 'rate-limited',
        retryAfterSeconds: Number(error.response.headers.get('Retry-After')),
      }
    }
    throw error
  }
}
