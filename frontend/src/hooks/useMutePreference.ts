import { useEffect, useState } from 'react'

const STORAGE_KEY = 'maylethos:muted'

function readMuted() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

export function useMutePreference(): [boolean, () => void] {
  const [muted, setMuted] = useState(readMuted)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(muted))
    } catch {
      // Storage can be blocked (private mode): the choice lasts until the page reloads.
    }
  }, [muted])

  return [muted, () => setMuted((current) => !current)]
}
