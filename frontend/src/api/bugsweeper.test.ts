import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchRanking, finishGame, saveScore, startGame } from './bugsweeper.ts'
import { ApiError } from './request.ts'

const API = import.meta.env.VITE_API_URL
const GAME_ID = '7f0c1f0e-5c4a-4f1e-9a3b-2d6f8e1c0a11'

function respondWith(status: number, body?: unknown) {
  const fetchMock = vi
    .fn()
    .mockResolvedValue(new Response(body === undefined ? null : JSON.stringify(body), { status }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('bugsweeper api', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('starts_a_game_and_returns_its_id', async () => {
    const fetchMock = respondWith(201, { gameId: GAME_ID })

    expect(await startGame()).toBe(GAME_ID)
    expect(fetchMock).toHaveBeenCalledWith(`${API}/api/bugsweeper/games`, {
      method: 'POST',
      headers: { 'Accept-Language': 'es' },
    })
  })

  it('finishes_a_game_with_the_server_time', async () => {
    const fetchMock = respondWith(200, { seconds: 38, newRecord: true })

    expect(await finishGame(GAME_ID)).toEqual({ seconds: 38, newRecord: true })
    expect(fetchMock).toHaveBeenCalledWith(`${API}/api/bugsweeper/games/${GAME_ID}/finish`, {
      method: 'POST',
      headers: { 'Accept-Language': 'es' },
    })
  })

  it('saves_a_score_with_the_nickname', async () => {
    const fetchMock = respondWith(201, { nickname: 'may_dev', seconds: 38, improved: true })

    const result = await saveScore(GAME_ID, 'may_dev')

    expect(result).toEqual({
      status: 'saved',
      score: { nickname: 'may_dev', seconds: 38, improved: true },
    })
    expect(fetchMock).toHaveBeenCalledWith(`${API}/api/bugsweeper/games/${GAME_ID}/score`, {
      method: 'POST',
      headers: { 'Accept-Language': 'es', 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'may_dev' }),
    })
  })

  it('reports_an_invalid_nickname', async () => {
    respondWith(400)

    expect(await saveScore(GAME_ID, 'mal mote')).toEqual({ status: 'invalid' })
  })

  it('reports_too_many_scores', async () => {
    respondWith(429)

    expect(await saveScore(GAME_ID, 'may_dev')).toEqual({ status: 'rate-limited' })
  })

  it('fails_to_save_on_other_errors', async () => {
    respondWith(409)

    await expect(saveScore(GAME_ID, 'may_dev')).rejects.toBeInstanceOf(ApiError)
  })

  it('fetches_the_ranking', async () => {
    const ranking = [{ position: 1, nickname: 'pato_dev', seconds: 42 }]
    const fetchMock = respondWith(200, ranking)
    const signal = new AbortController().signal

    expect(await fetchRanking(signal)).toEqual(ranking)
    expect(fetchMock).toHaveBeenCalledWith(`${API}/api/bugsweeper/scores`, {
      signal,
      headers: { 'Accept-Language': 'es' },
    })
  })
})
