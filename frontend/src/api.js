export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
export const tokenKey = 'anilover_access_token'

export async function api(path, options = {}) {
  const { authToken, ...requestOptions } = options
  const token = authToken ?? localStorage.getItem(tokenKey)
  const response = await fetch(`${API_URL}${path}`, {
    ...requestOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...requestOptions.headers,
    },
  })
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    const message = Array.isArray(body?.message) ? body.message.join(', ') : body?.message
    throw new Error(message || 'Unable to complete the request.')
  }
  return body
}
