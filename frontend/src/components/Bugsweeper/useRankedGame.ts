import { useRef, useState } from 'react'
import {
  type FinishedGame,
  finishGame,
  type SaveResult,
  saveScore,
  startGame,
} from '../../api/bugsweeper.ts'

export function useRankedGame() {
  const gameIdRef = useRef<Promise<string | undefined>>(undefined)
  const [finished, setFinished] = useState<FinishedGame>()

  function start() {
    gameIdRef.current = startGame().catch(() => undefined)
  }

  async function finish() {
    const current = gameIdRef.current
    const gameId = await current
    if (!gameId) {
      return
    }
    const result = await finishGame(gameId).catch(() => undefined)
    if (gameIdRef.current === current) {
      setFinished(result)
    }
  }

  async function save(nickname: string): Promise<SaveResult> {
    const gameId = await gameIdRef.current
    return saveScore(gameId!, nickname)
  }

  function reset() {
    gameIdRef.current = undefined
    setFinished(undefined)
  }

  return { finished, start, finish, save, reset }
}
