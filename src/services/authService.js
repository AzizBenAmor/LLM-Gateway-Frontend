import { request } from './api'

// Mock: any non-empty username and password are accepted.
export function login(username, password) {
  if (!username || !password) return Promise.reject(new Error('Username and password are required'))
  return request(() => ({
    token: 'mock-token',
    user: { id: 'u1', username, name: username, team_id: 't1' },
  }), { delay: 500 })
}

export function logout() {
  return request(() => ({ ok: true }), { delay: 100 })
}
