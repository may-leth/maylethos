import { useCallback, useEffect, useState } from 'react'
import { fetchRanking, type RankingEntry } from '../../api/bugsweeper.ts'

export type RankingState =
  { status: 'loading' } | { status: 'unavailable' } | { status: 'loaded'; entries: RankingEntry[] }

export function useRanking() {
  const [ranking, setRanking] = useState<RankingState>({ status: 'loading' })

  const load = useCallback(
    (signal?: AbortSignal) =>
      fetchRanking(signal).then(
        (entries) => setRanking({ status: 'loaded', entries }),
        () => {
          if (!signal?.aborted) {
            setRanking({ status: 'unavailable' })
          }
        },
      ),
    [],
  )

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [load])

  return { ranking, reload: () => load() }
}
