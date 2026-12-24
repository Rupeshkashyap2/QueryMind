import { useState } from 'react'
import { useConnection } from '../context/ConnectionContext'
import { connectDatabase, errorMessage } from '../services/api'

const FIELDS = [
  ['host', 'Host', 'text'],
  ['port', 'Port', 'number'],
  ['database', 'Database', 'text'],
  ['username', 'Username', 'text'],
  ['password', 'Password', 'password'],
]

const EMPTY = { host: 'localhost', port: '5432', database: '', username: '', password: '' }

export default function Connections() {
  const { refresh } = useConnection()
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  async function submit(event) {
    event.preventDefault()
    setLoading(true)
    setResult(null)
    try {
      const { data } = await connectDatabase({ ...form, port: Number(form.port) })
      setResult({ ok: true, text: `Connected to ${data.database}.` })
      setForm({ ...form, password: '' }) // don't keep the password around
      await refresh()
    } catch (error) {
      setResult({ ok: false, text: errorMessage(error) })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Database Connections</h1>
      <p className="mt-1 text-slate-500 dark:text-slate-400">
        Connect a PostgreSQL database. Use a read-only user.
      </p>

      <form
        onSubmit={submit}
        className="mt-6 max-w-md space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
      >
        {FIELDS.map(([name, label, type]) => (
          <label key={name} className="block text-sm font-medium">
            {label}
            <input
              name={name}
              type={type}
              value={form[name]}
              onChange={change}
              required
              autoComplete="off"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 outline-indigo-500 dark:border-slate-700"
            />
          </label>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? 'Connecting...' : 'Connect'}
        </button>

        {result && (
          <p
            role="status"
            className={`text-sm ${result.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}
          >
            {result.text}
          </p>
        )}
      </form>
    </>
  )
}
