import { afterEach, describe, expect, it, vi } from 'vitest'
import { wakeUpApi } from './wakeUpApi.ts'

describe('wakeUpApi', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('requests_the_profile_endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const signal = new AbortController().signal

    await wakeUpApi(signal)

    expect(fetchMock).toHaveBeenCalledWith(`${import.meta.env.VITE_API_URL}/api/me`, {
      signal,
      headers: { 'Accept-Language': 'es' },
    })
  })

  it('rejects_when_the_api_responds_with_an_error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 502 })))

    await expect(wakeUpApi(new AbortController().signal)).rejects.toThrow('API responded with 502')
  })
})
