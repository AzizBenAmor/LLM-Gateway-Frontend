import { ref, computed } from 'vue'
import * as authService from '@/services/authService'

const STORAGE_KEY = 'llm-gateway-auth'
const session = ref(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'))

export function useAuth() {
  const user = computed(() => session.value?.user ?? null)
  const isLoggedIn = computed(() => !!session.value?.token)

  async function login(username, password) {
    session.value = await authService.login(username, password)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session.value))
  }

  async function logout() {
    await authService.logout()
    session.value = null
    localStorage.removeItem(STORAGE_KEY)
  }

  return { user, isLoggedIn, login, logout }
}
