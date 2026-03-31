import { ref, computed } from 'vue'
import { api } from './api'
import { storage } from './storage'

export interface User {
  id: string
  username: string
  isGuest: boolean
  isAdmin: boolean
}

const user = ref<User | null>(null)
const token = ref<string>(storage.getItem('token') || '')

const savedUser = storage.getItem('user')
if (savedUser) {
  try {
    user.value = JSON.parse(savedUser)
  } catch {
    storage.removeItem('user')
    storage.removeItem('token')
  }
}

if (!user.value) {
  const guestUser: User = { id: 'guest', username: '游客', isGuest: true, isAdmin: false }
  user.value = guestUser
  token.value = 'guest'
  storage.setItem('token', 'guest')
  storage.setItem('user', JSON.stringify(guestUser))
}

const isLoggedIn = computed(() => !!user.value && !user.value.isGuest)
const isGuest = computed(() => user.value?.isGuest ?? true)
const isAdmin = computed(() => user.value?.isAdmin ?? false)
const username = computed(() => user.value?.username || '游客')

function setUser(userData: User, userToken: string) {
  user.value = userData
  token.value = userToken
  storage.setItem('token', userToken)
  storage.setItem('user', JSON.stringify(userData))
}

function logout() {
  const guestUser: User = { id: 'guest', username: '游客', isGuest: true, isAdmin: false }
  user.value = guestUser
  token.value = 'guest'
  storage.setItem('token', 'guest')
  storage.setItem('user', JSON.stringify(guestUser))
}

export function useAuth() {
  return {
    user,
    token,
    isLoggedIn,
    isGuest,
    isAdmin,
    username,
    api,
    setUser,
    logout
  }
}

