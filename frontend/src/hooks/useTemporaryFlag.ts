import { useEffect, useState } from 'react'

export function useTemporaryFlag(durationMs: number): [boolean, () => void] {
  const [activations, setActivations] = useState(0)

  useEffect(() => {
    if (activations === 0) {
      return
    }
    const timeoutId = setTimeout(() => setActivations(0), durationMs)
    return () => clearTimeout(timeoutId)
  }, [activations, durationMs])

  return [activations > 0, () => setActivations((count) => count + 1)]
}
