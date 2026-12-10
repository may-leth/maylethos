import { useEffect, useState } from 'react'
import { readStored, writeStored } from '../storage/safeStorage.ts'

const STORAGE_KEY = 'maylethos:muted'

export function useMutePreference(): [boolean, () => void] {
  const [muted, setMuted] = useState(() => readStored(STORAGE_KEY) === 'true')

  useEffect(() => {
    writeStored(STORAGE_KEY, String(muted))
  }, [muted])

  return [muted, () => setMuted((current) => !current)]
}
