import { afterEach, describe, expect, it, vi } from 'vitest'
import { type ContactRequest, sendContactMessage } from './contact.ts'

const CONTACT_REQUEST: ContactRequest = {
  name: 'Ada',
  email: 'ada@example.com',
  subject: 'Hola',
  message: 'Me ha encantado tu portfolio.',
}

describe('sendContactMessage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('posts_the_message_as_json', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 202 }))
    vi.stubGlobal('fetch', fetchMock)

    const result = await sendContactMessage(CONTACT_REQUEST)

    expect(result).toEqual({ status: 'sent' })
    expect(fetchMock).toHaveBeenCalledWith(`${import.meta.env.VITE_API_URL}/api/contact`, {
      method: 'POST',
      headers: { 'Accept-Language': 'es', 'Content-Type': 'application/json' },
      body: JSON.stringify(CONTACT_REQUEST),
    })
  })

  it('reports_when_to_retry_after_too_many_messages', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(new Response(null, { status: 429, headers: { 'Retry-After': '2700' } })),
    )

    const result = await sendContactMessage(CONTACT_REQUEST)

    expect(result).toEqual({ status: 'rate-limited', retryAfterSeconds: 2700 })
  })

  it('rejects_on_other_api_errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 400 })))

    await expect(sendContactMessage(CONTACT_REQUEST)).rejects.toThrow('API responded with 400')
  })

  it('rejects_on_network_errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(sendContactMessage(CONTACT_REQUEST)).rejects.toThrow('Failed to fetch')
  })
})
