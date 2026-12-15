import { ApiError, request } from './request.ts'

export type FinishedGame = {
  seconds: number
  newRecord: boolean
}

export type SavedScore = {
  nickname: string
  seconds: number
  improved: boolean
}

export type RankingEntry = {
  position: number
  nickname: string
  seconds: number
}

export type SaveResult =
  { status: 'saved'; score: SavedScore } | { status: 'invalid' } | { status: 'rate-limited' }

const GAMES_PATH = '/api/bugsweeper/games'

export async function startGame(): Promise<string> {
  const response = await request(GAMES_PATH, { method: 'POST' })
  const { gameId } = await response.json()
  return gameId
}

export async function finishGame(gameId: string): Promise<FinishedGame> {
  const response = await request(`${GAMES_PATH}/${gameId}/finish`, { method: 'POST' })
  return response.json()
}

export async function saveScore(gameId: string, nickname: string): Promise<SaveResult> {
  try {
    const response = await request(`${GAMES_PATH}/${gameId}/score`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname }),
    })
    return { status: 'saved', score: await response.json() }
  } catch (error) {
    if (error instanceof ApiError && error.response.status === 400) {
      return { status: 'invalid' }
    }
    if (error instanceof ApiError && error.response.status === 429) {
      return { status: 'rate-limited' }
    }
    throw error
  }
}

export async function fetchRanking(signal?: AbortSignal): Promise<RankingEntry[]> {
  const response = await request('/api/bugsweeper/scores', { signal })
  return response.json()
}
