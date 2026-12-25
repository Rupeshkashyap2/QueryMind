import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  timeout: 15000,
})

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
