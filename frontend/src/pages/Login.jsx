import { Loader2, Sparkles } from 'lucide-react'
import { useState } from 'react'
import Showcase from '../components/showcase/Showcase'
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
    <main className="grid min-h-screen overflow-hidden bg-zinc-50 text-zinc-900 lg:grid-cols-[1.3fr_1fr] dark:bg-zinc-950 dark:text-zinc-100">
      {/* The form comes first on a phone, the showcase first on a wide screen. */}
      <section className="order-2 flex flex-col items-center justify-center gap-10 bg-gradient-to-br from-indigo-500/15 via-transparent to-violet-500/10 px-8 py-12 lg:order-1">
        <div className="max-w-lg text-center">
          <h2 className="text-3xl font-semibold tracking-tight">Talk to your database</h2>
          <p className={`mt-2 text-sm ${muted}`}>Ask a question, review the SQL, and see the answer as a chart.</p>
        </div>
        <Showcase />
      </section>
      <div className="order-1 flex items-center justify-center p-6 lg:order-2">
      <form onSubmit={submit} className={`${card} enter w-full max-w-sm space-y-4`}>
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
      </div>
    </main>
  )
}
