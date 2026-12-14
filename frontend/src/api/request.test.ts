import { afterEach, describe, expect, it, vi } from 'vitest'
import { request, setApiLanguage } from './request.ts'

describe('request', () => {
  afterEach(() => {
    setApiLanguage('es')
    vi.unstubAllGlobals()
  })

  it('asks_the_api_in_the_chosen_language', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    setApiLanguage('en')

    await request('/api/me', { headers: { 'Content-Type': 'application/json' } })

    expect(fetchMock).toHaveBeenCalledWith(`${import.meta.env.VITE_API_URL}/api/me`, {
      headers: { 'Accept-Language': 'en', 'Content-Type': 'application/json' },
    })
  })
})
