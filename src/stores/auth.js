import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import * as authService from '@/services/authService'

const KEY = 'portfolio-admin'

function readSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(KEY))
    return session?.expiresAt > Date.now() ? session : null
  } catch {
    return null
  }
}

/** La session reste dans l'onglet : le fermer déconnecte. */
export const useAuthStore = defineStore('auth', () => {
  const session = ref(readSession())
  const isLoggedIn = computed(() => session.value !== null)
  const token = computed(() => session.value?.token ?? null)
  const email = computed(() => session.value?.email ?? '')

  function open({ token, expiresIn, admin }) {
    session.value = { token, email: admin.email, expiresAt: Date.now() + expiresIn * 1000 }
    sessionStorage.setItem(KEY, JSON.stringify(session.value))
  }

  const login = async (credentials) => open(await authService.login(credentials))
  /** L'API renvoie une nouvelle session : on reste connectée sur cet appareil. */
  const changePassword = async (passwords) => open(await authService.changePassword(passwords))

  function clear() {
    session.value = null
    sessionStorage.removeItem(KEY)
  }

  async function logout() {
    try {
      await authService.logout()
    } finally {
      clear()
    }
  }

  const isExpired = () => session.value !== null && session.value.expiresAt <= Date.now()

  return { isLoggedIn, token, email, login, logout, changePassword, clear, isExpired }
})
