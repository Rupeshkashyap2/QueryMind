import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  timeout: 15000,
})

export const getTables = () => api.get('/database/tables')
export const getSchema = () => api.get('/database/schema')
export const connectDatabase = (details) => api.post('/database/connect', details)

// Turns any API error into one readable sentence.
export function errorMessage(error) {
  const detail = error.response?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) return detail.map((d) => `${d.field}: ${d.message}`).join(', ')
  return 'Cannot reach the backend. Is it running?'
}
