import axios from 'axios'

const api = axios.create({
  // Set VITE_API_URL when the backend is somewhere other than your computer.
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api',
  timeout: 15000,
})

// The login token lasts until the browser tab is closed.
const TOKEN = 'querymind-token'
export const getToken = () => sessionStorage.getItem(TOKEN)
export const setToken = (token) => sessionStorage.setItem(TOKEN, token)
export const clearToken = () => sessionStorage.removeItem(TOKEN)
export const SIGNED_OUT = 'querymind-signed-out'

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(undefined, (error) => {
  // An expired token sends you back to the sign-in page.
  if (error.response?.status === 401 && !error.config.url.startsWith('/auth/')) {
    clearToken()
    window.dispatchEvent(new Event(SIGNED_OUT))
  }
  return Promise.reject(error)
})

// A free server that has been asleep can take about a minute to answer.
export const getAuthStatus = () => api.get('/auth/status', { timeout: 90000 })
export const login = (username, password) => api.post('/auth/login', { username, password })

export const getTables = () => api.get('/database/tables')
export const getSchema = () => api.get('/database/schema')
// Generating can take a while if the AI is busy and the backend retries.
export const generateSql = (question, previous = null) =>
  api.post('/query/generate', { question, previous }, { timeout: 200000 })
export const executeSql = (sql, question) => api.post('/query/execute', { sql, question })
export const getHistory = (search) => api.get('/query/history', { params: { search } })
export const deleteHistory = (id) => api.delete(`/query/history/${id}`)
export const getAnalytics = () => api.get('/analytics/summary')
export const connectDatabase = (details) => api.post('/database/connect', details)

// Turns any API error into one readable sentence.
export function errorMessage(error) {
  const detail = error.response?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) return detail.map((d) => `${d.field}: ${d.message}`).join(', ')
  return 'Cannot reach the backend. Is it running?'
}
