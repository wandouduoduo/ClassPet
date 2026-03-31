import axios, { type AxiosError } from 'axios'
import { storage } from '@/storage/storage'

declare const uni: any

let globalErrorHandler: ((message: string) => void) | null = null
let unauthorizedHandler: (() => void) | null = null

export function setGlobalErrorHandler(handler: (message: string) => void) {
  globalErrorHandler = handler
}

export function setUnauthorizedHandler(handler: () => void) {
  unauthorizedHandler = handler
}

function joinUrl(baseUrl: string, path: string) {
  if (!baseUrl) return path
  if (baseUrl.endsWith('/') && path.startsWith('/')) return baseUrl + path.slice(1)
  if (!baseUrl.endsWith('/') && !path.startsWith('/')) return baseUrl + '/' + path
  return baseUrl + path
}

function getApiBaseUrl(): string {
  // mini program 环境下需要绝对地址（http/https），你可以在运行时把它写入 storage
  // 例如：storage.setItem('pet-garden-api-base', 'https://your-domain/pet-garden/api')
  return storage.getItem('pet-garden-api-base') || '/pet-garden/api'
}

function getAuthHeader() {
  const token = storage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

// Web：走 axios（保留 axios 的错误形状，方便页面里的 error.response?.data）
const axiosApi = axios.create()
axiosApi.interceptors.request.use((config) => {
  const headers = getAuthHeader()
  if (Object.keys(headers).length > 0) {
    config.headers = { ...(config.headers ?? {}), ...headers } as any
  }
  return config
})
axiosApi.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const message =
      (error.response?.data as any)?.error ||
      error.message ||
      '请求失败'

    globalErrorHandler?.(message)

    if (error.response?.status === 401) {
      unauthorizedHandler?.()
    }
    return Promise.reject(error)
  }
)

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
        const statusCode = res.statusCode
        const payload = res.data

        if (statusCode >= 200 && statusCode < 300) {
          resolve({ data: payload })
          return
        }

        const message = payload?.error || res.errMsg || '请求失败'
        globalErrorHandler?.(message)
        if (statusCode === 401) unauthorizedHandler?.()

        reject({
          message,
          response: {
            status: statusCode,
            data: payload
          }
        })
      },
      fail: (err: any) => {
        const message = err?.errMsg || err?.message || '请求失败'
        globalErrorHandler?.(message)
        reject({
          message,
          response: { status: 0, data: { error: message } }
        })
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
    const res = await axiosApi.get(fullUrl)
    return { data: res.data }
  },
  async post(url: string, data?: any) {
    if (typeof uni !== 'undefined' && typeof uni.request === 'function') {
      return uniRequest('POST', url, data)
    }
    const fullUrl = joinUrl(getApiBaseUrl(), url)
    const res = await axiosApi.post(fullUrl, data)
    return { data: res.data }
  },
  async put(url: string, data?: any) {
    if (typeof uni !== 'undefined' && typeof uni.request === 'function') {
      return uniRequest('PUT', url, data)
    }
    const fullUrl = joinUrl(getApiBaseUrl(), url)
    const res = await axiosApi.put(fullUrl, data)
    return { data: res.data }
  },
  async delete(url: string) {
    if (typeof uni !== 'undefined' && typeof uni.request === 'function') {
      return uniRequest('DELETE', url)
    }
    const fullUrl = joinUrl(getApiBaseUrl(), url)
    const res = await axiosApi.delete(fullUrl)
    return { data: res.data }
  }
}

