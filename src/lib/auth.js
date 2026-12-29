import { api, unwrap } from './api'

export async function fetchCurrentUser() {
  try {
    const result = unwrap(await api.get('/users/current-user'))
    return result?.user || result?.currentUser || result || null
  } catch (error) {
    if (error?.response?.status === 401) return null
    throw error
  }
}
