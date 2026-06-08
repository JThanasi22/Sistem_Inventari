const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')
const API_BASE = base.endsWith('/api') ? base : `${base}/api`

const TOKEN_KEY = 'auth-token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  const token = getToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(data.error || 'request_failed')
    error.code = data.error || 'request_failed'
    error.status = response.status
    error.shortages = data.shortages
    error.details = data.details
    throw error
  }

  return data
}

export const authApi = {
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
}

export const usersApi = {
  me: () => request('/users/me'),
  updateMe: (payload) => request('/users/me', { method: 'PATCH', body: JSON.stringify(payload) }),
  list: () => request('/users'),
  create: (payload) => request('/users', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) => request(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
}

function buildQuery(params) {
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value != null && value !== '') qs.set(key, value)
  })
  const query = qs.toString()
  return query ? `?${query}` : ''
}

export const articlesApi = {
  list: (params = {}) => request(`/articles${buildQuery(params)}`),
  get: (id) => request(`/articles/${id}`),
  create: (payload) => request('/articles', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) => request(`/articles/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
}

export const systemApi = {
  shutdown: () => request('/system/shutdown', { method: 'POST' }),
}

export const productsApi = {
  list: () => request('/products'),
  get: (id) => request(`/products/${id}`),
  create: (payload) => request('/products', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => request(`/products/${id}`, { method: 'DELETE' }),
  produce: (id) => request(`/products/${id}/produce`, { method: 'POST' }),
}
