const API_URL = import.meta.env.VITE_API_URL

export async function request(path: string, signal: AbortSignal): Promise<Response> {
  const response = await fetch(`${API_URL}${path}`, { signal })
  if (!response.ok) {
    throw new Error(`API responded with ${response.status}`)
  }
  return response
}
