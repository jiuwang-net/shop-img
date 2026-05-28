import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(null)
  const credits = ref(0)

  const isLoggedIn = computed(() => !!token.value)

  function setToken(newToken) {
    token.value = newToken
    if (newToken) {
      localStorage.setItem('token', newToken)
    } else {
      localStorage.removeItem('token')
    }
  }

  function setUserInfo(info) {
    userInfo.value = info
  }

  function setCredits(newCredits) {
    credits.value = newCredits
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    credits.value = 0
    localStorage.removeItem('token')
  }

  return {
    token,
    userInfo,
    credits,
    isLoggedIn,
    setToken,
    setUserInfo,
    setCredits,
    logout
  }
})
