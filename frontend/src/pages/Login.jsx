import { Loader2, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { card, field, muted, primary } from '../components/ui/styles'
import { errorMessage, login, setToken } from '../services/api'

export default function Login({ onSignedIn }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { data } = await login(username.trim(), password)
      setToken(data.token)
      onSignedIn()
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-4 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <form onSubmit={submit} className={`${card} w-full max-w-sm space-y-4`}>
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold">
            <Sparkles size={20} className="text-indigo-500" /> QueryMind
          </h1>
          <p className={`mt-1 text-sm ${muted}`}>Sign in to continue.</p>
        </div>
        <label className="block text-sm font-medium">
          Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" className={`${field} mt-1`} />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" className={`${field} mt-1`} />
        </label>
        {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        <button type="submit" disabled={busy} className={`${primary} w-full justify-center`}>
          {busy && <Loader2 size={16} className="animate-spin" />} Sign in
        </button>
      </form>
    </main>
  )
}
