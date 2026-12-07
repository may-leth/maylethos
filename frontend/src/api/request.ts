const API_URL = import.meta.env.VITE_API_URL

export class ApiError extends Error {
  readonly response: Response

  constructor(response: Response) {
    super(`API responded with ${response.status}`)
    this.response = response
  }
}

export async function request(path: string, init: RequestInit): Promise<Response> {
  const response = await fetch(`${API_URL}${path}`, init)
  if (!response.ok) {
    throw new ApiError(response)
  }
  return response
}
