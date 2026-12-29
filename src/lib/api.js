import axios from 'axios'

const refreshTokenPath = '/auth/refresh-token'
const accessTokenStorageKey = 'krikbuzz:access-token'
export const authSessionExpiredEvent = 'auth:session-expired'
let refreshPromise

export function storeAccessToken(token) {
  try {
    if (typeof token !== 'string' || !token.trim()) {
      window.sessionStorage.removeItem(accessTokenStorageKey)
      return
    }
    window.sessionStorage.setItem(accessTokenStorageKey, token)
  } catch (error) {
    console.error('Could not store the access token for this session:', error)
    throw new Error('Could not save the sign-in session in this browser.', { cause: error })
  }
}

export function clearAccessToken() {
  try {
    window.sessionStorage.removeItem(accessTokenStorageKey)
  } catch (error) {
    console.error('Could not clear the stored access token:', error)
  }
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  withCredentials: true,
})

api.interceptors.request.use((config) => {
  let token = null
  try {
    if (typeof window !== 'undefined') token = window.sessionStorage.getItem(accessTokenStorageKey)
  } catch (error) {
    console.error('Could not read the stored access token:', error)
  }
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  config.withCredentials = true
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error?.config
    const status = error?.response?.status
    const errorCode = error?.response?.data?.code
    const requestPath = String(request?.url || '').split('?')[0]
    const isAuthEntryRequest = ['/auth/login', '/auth/signup', refreshTokenPath]
      .some((path) => requestPath.endsWith(path))

    if (
      !request
      || request._retry
      || isAuthEntryRequest
      || (status !== 401 && errorCode !== 'ACCESS_TOKEN_MISSING')
    ) {
      return Promise.reject(error)
    }

    request._retry = true

    try {
      if (!refreshPromise) {
        refreshPromise = api.post(refreshTokenPath).finally(() => {
          refreshPromise = null
        })
      }

      const refreshResponse = await refreshPromise
      const refreshedToken = unwrap(refreshResponse)?.token
      if (refreshedToken) storeAccessToken(refreshedToken)
      return api.request(request)
    } catch (refreshError) {
      const refreshStatus = refreshError?.response?.status
      const refreshCode = refreshError?.response?.data?.code
      if (refreshStatus === 401 || refreshStatus === 403 || refreshCode === 'ACCESS_TOKEN_MISSING') {
        if (typeof window !== 'undefined') {
          clearAccessToken()
          window.dispatchEvent(new Event(authSessionExpiredEvent))
        }
      }
      return Promise.reject(refreshError)
    }
  },
)

export function unwrap(response) {
  const payload = response?.data
  return payload?.data ?? payload
}

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.message
    || error?.response?.data?.error
    || error?.message
    || fallback
}
