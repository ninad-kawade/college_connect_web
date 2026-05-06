import { useAuthStore } from '../stores/authStore'

export const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || 'http://localhost:5000'
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || `${API_ORIGIN}/api/v1`

type ApiOptions = RequestInit & {
  formData?: boolean
}

export class ApiError extends Error {
  status: number
  data?: unknown

  constructor(
    message: string,
    status: number,
    data?: unknown
  ) {
    super(message)
    this.status = status
    this.data = data
    this.name = 'ApiError'
  }
}

export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const token = useAuthStore.getState().token
  const headers = new Headers(options.headers)

  if (!options.formData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers,
    })

    // Handle 401 Unauthorized - redirect to login
    if (response.status === 401) {
      useAuthStore.getState().clearAuth()
      window.location.href = '/login'
      throw new ApiError('Session expired. Please login again.', 401)
    }

    const payload = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new ApiError(
        payload.message || `Request failed with status ${response.status}`,
        response.status,
        payload
      )
    }

    return payload.data ?? payload
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    // Network or other errors
    throw new ApiError(
      error instanceof Error ? error.message : 'Network error. Please check your connection.',
      0
    )
  }
}
