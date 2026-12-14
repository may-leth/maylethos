import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchProfile, type Profile } from './profile.ts'

describe('fetchProfile', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns_the_profile_from_the_api', async () => {
    const profile: Profile = {
      name: 'Mayleth Carrascal Molina',
      role: 'Desarrolladora backend Java',
      stack: ['Java 21', 'Spring Boot'],
    }
    const fetchMock = vi.fn().mockResolvedValue(Response.json(profile))
    vi.stubGlobal('fetch', fetchMock)

    const result = await fetchProfile()

    expect(result).toEqual(profile)
    expect(fetchMock).toHaveBeenCalledWith(`${import.meta.env.VITE_API_URL}/api/me`, {
      headers: { 'Accept-Language': 'es' },
    })
  })
})
