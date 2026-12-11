const API_BASE = '/api'

// Retrieve session token from localStorage
function getToken(): string | null {
  return localStorage.getItem('olu_session')
}

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }))
    throw new Error(error.error || `HTTP ${response.status}`)
  }

  return response.json()
}

// Auth
export const authApi = {
  verifyPin: (pin: string) =>
    fetchApi<{ success: boolean; token?: string; error?: string }>(
      '/authentication/verify-pin',
      { method: 'POST', body: JSON.stringify({ pin }) }
    ),

  verifySession: () =>
    fetchApi<{ valid: boolean }>('/authentication/verify-session'),

  adminLogin: (username: string, password: string) =>
    fetchApi<{ success: boolean; token?: string }>(
      '/authentication/admin-login',
      { method: 'POST', body: JSON.stringify({ username, password }) }
    ),

  changePin: (currentPin: string, newPin: string) =>
    fetchApi<{ success: boolean }>(
      '/authentication/change-pin',
      { method: 'POST', body: JSON.stringify({ currentPin, newPin }) }
    ),
}

// Settings
export const settingsApi = {
  get: () => fetchApi<{ data: Record<string, unknown> }>('/settings'),
  update: (data: Record<string, unknown>) =>
    fetchApi('/settings', { method: 'PUT', body: JSON.stringify(data) }),
}

// Love Letter
export const letterApi = {
  get: () => fetchApi<{ data: Record<string, unknown> }>('/settings/letter'),
  update: (data: Record<string, unknown>) =>
    fetchApi('/settings/letter', { method: 'PUT', body: JSON.stringify(data) }),
}

// Photos
export const photosApi = {
  list: () => fetchApi<{ data: unknown[] }>('/media/photos'),
  upload: (formData: FormData) =>
    fetch(`${API_BASE}/media/photos`, {
      method: 'POST',
      body: formData,
      headers: { Authorization: `Bearer ${getToken() || ''}` },
      credentials: 'include',
    }).then((r) => r.json()),
  update: (id: string, data: Record<string, unknown>) =>
    fetchApi(`/media/photos/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    fetchApi(`/media/photos/${id}`, { method: 'DELETE' }),
  reorder: (ids: string[]) =>
    fetchApi('/media/photos/reorder', { method: 'POST', body: JSON.stringify({ ids }) }),
}

// Videos
export const videosApi = {
  list: () => fetchApi<{ data: unknown[] }>('/media/videos'),
  upload: (formData: FormData) =>
    fetch(`${API_BASE}/media/videos`, {
      method: 'POST',
      body: formData,
      headers: { Authorization: `Bearer ${getToken() || ''}` },
      credentials: 'include',
    }).then((r) => r.json()),
  update: (id: string, data: Record<string, unknown>) =>
    fetchApi(`/media/videos/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    fetchApi(`/media/videos/${id}`, { method: 'DELETE' }),
}

// Music
export const musicApi = {
  list: () => fetchApi<{ data: unknown[] }>('/media/music'),
  upload: (formData: FormData) =>
    fetch(`${API_BASE}/media/music`, {
      method: 'POST',
      body: formData,
      headers: { Authorization: `Bearer ${getToken() || ''}` },
      credentials: 'include',
    }).then((r) => r.json()),
  update: (id: string, data: Record<string, unknown>) =>
    fetchApi(`/media/music/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    fetchApi(`/media/music/${id}`, { method: 'DELETE' }),
  setDefault: (id: string) =>
    fetchApi(`/media/music/${id}/set-default`, { method: 'POST' }),
}

// Timeline
export const timelineApi = {
  list: () => fetchApi<{ data: unknown[] }>('/settings/timeline'),
  create: (data: Record<string, unknown>) =>
    fetchApi('/settings/timeline', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Record<string, unknown>) =>
    fetchApi(`/settings/timeline/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    fetchApi(`/settings/timeline/${id}`, { method: 'DELETE' }),
}

// Surprise
export const surpriseApi = {
  get: () => fetchApi<{ data: Record<string, unknown> }>('/settings/surprise'),
  update: (data: Record<string, unknown>) =>
    fetchApi('/settings/surprise', { method: 'PUT', body: JSON.stringify(data) }),
}
