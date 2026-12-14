const API_URL = import.meta.env.VITE_API_URL

let apiLanguage = 'es'

type RequestOptions = Omit<RequestInit, 'headers'> & {
  headers?: Record<string, string>
}

export class ApiError extends Error {
  readonly response: Response

  constructor(response: Response) {
    super(`API responded with ${response.status}`)
    this.response = response
  }
}

export function setApiLanguage(language: string) {
  apiLanguage = language
}

export async function request(path: string, init: RequestOptions): Promise<Response> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { 'Accept-Language': apiLanguage, ...init.headers },
  })
  if (!response.ok) {
    throw new ApiError(response)
  }
  return response
}
