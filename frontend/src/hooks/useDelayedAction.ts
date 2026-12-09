import { useEffect, useEffectEvent, useState } from 'react'

export function useDelayedAction(action: () => void, delayMs: number): () => void {
  const [requested, setRequested] = useState(false)
  const run = useEffectEvent(action)

  useEffect(() => {
    if (!requested) {
      return
    }
    const timeoutId = setTimeout(run, delayMs)
    return () => clearTimeout(timeoutId)
  }, [requested, delayMs])

  return () => setRequested(true)
}
