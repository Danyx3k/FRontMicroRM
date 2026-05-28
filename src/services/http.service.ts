import type { ApiErrorResponse } from '../interfaces/api-response.interface'

const BASE_URL = '/api/v1'

let getAccessToken: (() => Promise<string | undefined>) | null = null

/** Registra cómo obtener el Bearer token (p. ej. desde Auth0). */
export function setAuthTokenGetter(fn: (() => Promise<string | undefined>) | null): void {
  getAccessToken = fn
}

async function request<T>(path: string, options: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined)
  }

  const isJsonBody =
    options.body !== undefined && options.body !== null && options.method !== 'GET' && options.method !== 'HEAD'
  if (isJsonBody) {
    headers['Content-Type'] = 'application/json'
  }

  if (getAccessToken) {
    const token = await getAccessToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers
  })

  if (!response.ok) {
    const raw = await response.text()
    let errorBody: ApiErrorResponse
    try {
      errorBody = (raw ? JSON.parse(raw) : {}) as ApiErrorResponse
    } catch {
      errorBody = {
        code: String(response.status),
        message: raw?.trim() || response.statusText
      }
    }
    if (!errorBody.codigo && !errorBody.code) {
      errorBody.code = String(response.status)
    }
    if (!errorBody.mensaje && !errorBody.message) {
      errorBody.message = response.statusText
    }
    throw errorBody
  }

  if (response.status === 204) {
    return undefined as T
  }

  const ct = response.headers.get('content-type')
  if (ct && ct.includes('application/json')) {
    return response.json() as Promise<T>
  }
  return undefined as T
}

export const httpService = {
  get<T>(path: string): Promise<T> {
    return request<T>(path, { method: 'GET' })
  },

  post<T>(path: string, body: unknown): Promise<T> {
    return request<T>(path, {
      method: 'POST',
      body: JSON.stringify(body)
    })
  }
}
