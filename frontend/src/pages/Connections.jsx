import { CheckCircle2, Eye, EyeOff, Loader2, ShieldCheck, XCircle } from 'lucide-react'
import { useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import { card, field, muted, primary, secondary } from '../components/ui/styles'
import { useConnection } from '../context/ConnectionContext'
import { connectDatabase, errorMessage } from '../services/api'
import { parseConnectionUri } from '../utils/connectionUri'

const FIELDS = [
  ['host', 'Host', 'text', 'col-span-2'],
  ['port', 'Port', 'number', 'col-span-1'],
  ['database', 'Database', 'text', 'col-span-3'],
  ['username', 'Username', 'text', 'col-span-3'],
  ['password', 'Password', 'password', 'col-span-3'],
]

const EMPTY = { host: 'localhost', port: '5432', database: '', username: '', password: '' }

export default function Connections() {
  const { refresh } = useConnection()
  const [form, setForm] = useState(EMPTY)
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const [uri, setUri] = useState('')

  function fillFromUri() {
    try {
      setForm(parseConnectionUri(uri))
      setUri('') // it contains a password
      setResult(null)
    } catch {
      setResult({ ok: false, text: 'Use the form postgresql://user:password@host:5432/database' })
    }
  }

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
      <PageHeader title="Database Connections">Connect a PostgreSQL database.</PageHeader>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr] lg:items-start">
        <form onSubmit={submit} className={`${card} grid grid-cols-3 gap-4`}>
          {FIELDS.map(([name, label, type, span]) => (
            <div key={name} className={span}>
              <label htmlFor={name} className="text-sm font-medium">{label}</label>
              <div className="relative mt-1">
                <input
                  id={name}
                  name={name}
                  type={name === 'password' && show ? 'text' : type}
                  value={form[name]}
                  onChange={change}
                  required
                  autoComplete="off"
                  className={field}
                />
                {name === 'password' && (
                  <button type="button" onClick={() => setShow(!show)} className="absolute top-2.5 right-3 text-zinc-400" aria-label={show ? 'Hide characters' : 'Show characters'}>
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                )}
              </div>
            </div>
          ))}

          <button type="submit" disabled={loading} className={`col-span-3 ${primary}`}>
            {loading && <Loader2 size={16} className="animate-spin" />}
            {loading ? 'Connecting...' : 'Connect'}
          </button>

          {result && (
            <p role="status" className={`col-span-3 flex items-center gap-2 text-sm ${result.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
              {result.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
              {result.text}
            </p>
          )}
        </form>

        <div className="space-y-4">
        <div className={card}>
          <label htmlFor="uri" className="text-sm font-medium">Or paste a connection URI</label>
          <textarea id="uri" rows={3} value={uri} onChange={(e) => setUri(e.target.value)} placeholder="postgresql://user:password@localhost:5432/shop_demo" autoComplete="off" spellCheck={false} className={`${field} mt-2 font-mono text-xs`} />
          <button type="button" onClick={fillFromUri} disabled={!uri.trim()} className={`${secondary} mt-2 w-full justify-center`}>Fill the form</button>
        </div>

        <div className={card}>
          <h2 className="flex items-center gap-2 font-semibold">
            <ShieldCheck size={18} className="text-emerald-500" /> Keeping your data safe
          </h2>
          <ul className={`mt-3 list-disc space-y-2 pl-5 text-sm ${muted}`}>
            <li>Use a read-only database user.</li>
            <li>Superuser accounts are refused.</li>
            <li>Only SELECT queries can run.</li>
            <li>Your password is not saved in the browser.</li>
          </ul>
        </div>
        </div>
      </div>
    </>
  )
}
