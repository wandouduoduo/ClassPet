import axios from 'axios'
import { storage } from './storage'

declare const uni: any

let globalErrorHandler: ((message: string) => void) | null = null

export function setGlobalErrorHandler(handler: (message: string) => void) {
  globalErrorHandler = handler
}

function joinUrl(baseUrl: string, path: string) {
  if (!baseUrl) return path
  if (baseUrl.endsWith('/') && path.startsWith('/')) return baseUrl + path.slice(1)
  if (!baseUrl.endsWith('/') && !path.startsWith('/')) return baseUrl + '/' + path
  return baseUrl + path
}

function getApiBaseUrl(): string {
  // 小程序环境建议在启动时通过 storage 写入完整 HTTPS 地址
  // 例如 storage.setItem('pet-garden-api-base', 'https://your-domain/pet-garden/api')
  return storage.getItem('pet-garden-api-base') || '/pet-garden/api'
}

function getAuthHeader() {
  const token = storage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

const axiosApi = axios.create()

async function uniRequest(method: string, url: string, data?: any) {
  const baseUrl = getApiBaseUrl()
  const fullUrl = joinUrl(baseUrl, url)
  const header = getAuthHeader()

  return new Promise<{ data: any }>((resolve, reject) => {
    if (typeof uni === 'undefined' || typeof uni.request !== 'function') {
      return reject(new Error('uni.request 不可用'))
    }

    uni.request({
      url: fullUrl,
      method: method.toUpperCase(),
      data,
      header,
      success: (res: any) => {
        const code = res.statusCode
        const payload = res.data
        if (code >= 200 && code < 300) {
          resolve({ data: payload })
        } else {
          const message = payload?.error || res.errMsg || '请求失败'
          globalErrorHandler?.(message)
          reject({ message, response: { status: code, data: payload } })
        }
      },
      fail: (err: any) => {
        const message = err?.errMsg || err?.message || '请求失败'
        globalErrorHandler?.(message)
        reject({ message, response: { status: 0, data: { error: message } } })
      }
    })
  })
}

type ApiClient = {
  get: (url: string) => Promise<{ data: any }>
  post: (url: string, data?: any) => Promise<{ data: any }>
  put: (url: string, data?: any) => Promise<{ data: any }>
  delete: (url: string) => Promise<{ data: any }>
}

export const api: ApiClient = {
  async get(url: string) {
    if (typeof uni !== 'undefined' && typeof uni.request === 'function') {
      return uniRequest('GET', url)
    }
    const fullUrl = joinUrl(getApiBaseUrl(), url)
    const res = await axiosApi.get(fullUrl, { headers: getAuthHeader() })
    return { data: res.data }
  },
  async post(url: string, data?: any) {
    if (typeof uni !== 'undefined' && typeof uni.request === 'function') {
      return uniRequest('POST', url, data)
    }
    const fullUrl = joinUrl(getApiBaseUrl(), url)
    const res = await axiosApi.post(fullUrl, data, { headers: getAuthHeader() })
    return { data: res.data }
  },
  async put(url: string, data?: any) {
    if (typeof uni !== 'undefined' && typeof uni.request === 'function') {
      return uniRequest('PUT', url, data)
    }
    const fullUrl = joinUrl(getApiBaseUrl(), url)
    const res = await axiosApi.put(fullUrl, data, { headers: getAuthHeader() })
    return { data: res.data }
  },
  async delete(url: string) {
    if (typeof uni !== 'undefined' && typeof uni.request === 'function') {
      return uniRequest('DELETE', url)
    }
    const fullUrl = joinUrl(getApiBaseUrl(), url)
    const res = await axiosApi.delete(fullUrl, { headers: getAuthHeader() })
    return { data: res.data }
  }
}

