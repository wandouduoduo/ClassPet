// 平台无关的存储适配层
// 目标：让业务代码尽量不依赖 localStorage / window
// 优先级：
// 1) uni-app（uni.getStorageSync 等）
// 2) 微信小程序原生（wx.getStorageSync 等）
// 3) Web localStorage
// 4) 内存兜底

declare const uni: any
declare const wx: any

type StorageLike = {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
}

const memory = new Map<string, string>()

function canUseLocalStorage(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
  } catch {
    return false
  }
}

export const storage: StorageLike = {
  getItem(key) {
    if (typeof uni !== 'undefined' && typeof uni.getStorageSync === 'function') {
      const v = uni.getStorageSync(key)
      return v == null ? null : String(v)
    }
    if (typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function') {
      const v = wx.getStorageSync(key)
      return v == null ? null : String(v)
    }
    if (canUseLocalStorage()) return window.localStorage.getItem(key)
    return memory.get(key) ?? null
  },
  setItem(key, value) {
    if (typeof uni !== 'undefined' && typeof uni.setStorageSync === 'function') {
      uni.setStorageSync(key, value)
      return
    }
    if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
      wx.setStorageSync(key, value)
      return
    }
    if (canUseLocalStorage()) window.localStorage.setItem(key, value)
    else memory.set(key, value)
  },
  removeItem(key) {
    if (typeof uni !== 'undefined' && typeof uni.removeStorageSync === 'function') {
      uni.removeStorageSync(key)
      return
    }
    if (typeof wx !== 'undefined' && typeof wx.removeStorageSync === 'function') {
      wx.removeStorageSync(key)
      return
    }
    if (canUseLocalStorage()) window.localStorage.removeItem(key)
    else memory.delete(key)
  }
}

