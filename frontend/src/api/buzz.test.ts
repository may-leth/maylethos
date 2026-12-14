import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from './request.ts'
import { sendBuzz } from './buzz.ts'

function respondWith(status: number) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('sendBuzz', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('posts_the_buzz', async () => {
    const fetchMock = respondWith(202)

    const result = await sendBuzz()

    expect(result).toBe('sent')
    expect(fetchMock).toHaveBeenCalledWith(`${import.meta.env.VITE_API_URL}/api/buzz`, {
      method: 'POST',
      headers: { 'Accept-Language': 'es' },
    })
  })

  it('reports_too_many_buzzes', async () => {
    respondWith(429)

    expect(await sendBuzz()).toBe('rate-limited')
  })

  it('fails_on_other_errors', async () => {
    respondWith(500)

    await expect(sendBuzz()).rejects.toBeInstanceOf(ApiError)
  })
})
