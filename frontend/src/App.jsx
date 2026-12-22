import { useEffect, useState } from 'react'
import { getHealth } from './services/api'

export default function App() {
  const [status, setStatus] = useState('Checking...')

  useEffect(() => {
    getHealth()
      .then(() => setStatus('Backend connected'))
      .catch(() => setStatus('Backend not reachable'))
  }, [])

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white">
      <h1 className="text-4xl font-bold">QueryMind</h1>
      <p className="mt-4 text-slate-300">{status}</p>
    </main>
  )
}