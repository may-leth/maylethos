const API_URL = import.meta.env.VITE_API_URL

export async function wakeUpApi(signal: AbortSignal): Promise<void> {
  const response = await fetch(`${API_URL}/api/me`, { signal })
  if (!response.ok) {
    throw new Error(`API responded with ${response.status}`)
  }
}
