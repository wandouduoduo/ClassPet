import { ref, computed } from 'vue'
import { api, setGlobalErrorHandler as setApiGlobalErrorHandler, setUnauthorizedHandler } from '@/api/client'
import { storage } from '@/storage/storage'

interface User {
  id: string
  username: string
  isGuest: boolean
  isAdmin: boolean
}

export function setGlobalErrorHandler(handler: (message: string) => void) {
  setApiGlobalErrorHandler(handler)
}

// 全局状态（模块级别单例）
const user = ref<User | null>(null)
const token = ref<string>(storage.getItem('token') || '')

// 初始化用户状态
const savedUser = storage.getItem('user')
if (savedUser) {
  try {
    user.value = JSON.parse(savedUser)
  } catch {
    storage.removeItem('user')
    storage.removeItem('token')
  }
}

// 如果没有用户，自动设置为游客
if (!user.value) {
  const guestUser = { id: 'guest', username: '游客', isGuest: true, isAdmin: false }
  user.value = guestUser
  token.value = 'guest'
  storage.setItem('token', 'guest')
  storage.setItem('user', JSON.stringify(guestUser))
}

// 计算属性
const isLoggedIn = computed(() => !!user.value && !user.value.isGuest)
const isGuest = computed(() => user.value?.isGuest ?? true)
const isAdmin = computed(() => user.value?.isAdmin ?? false)
const username = computed(() => user.value?.username || '游客')

// 设置用户
function setUser(userData: User, userToken: string) {
  user.value = userData
  token.value = userToken
  storage.setItem('token', userToken)
  storage.setItem('user', JSON.stringify(userData))
}

// 退出登录（回到游客模式）
function logout() {
  const guestUser = { id: 'guest', username: '游客', isGuest: true, isAdmin: false }
  user.value = guestUser
  token.value = 'guest'
  storage.setItem('token', 'guest')
  storage.setItem('user', JSON.stringify(guestUser))
}

// 获取用户信息（已登录用户）
async function fetchUserInfo() {
  if (isGuest.value) return
  try {
    const res = await api.get('/auth/me')
    user.value = res.data.user
  } catch {
    logout()
  }
}

export function useAuth() {
  // 401 统一由 api 层触发，这里决定是否需要回退游客模式
  setUnauthorizedHandler(() => {
    if (!isGuest.value) logout()
  })

  return {
    user,
    token,
    isLoggedIn,
    isGuest,
    isAdmin,
    username,
    api,
    setUser,
    logout,
    fetchUserInfo
  }
}