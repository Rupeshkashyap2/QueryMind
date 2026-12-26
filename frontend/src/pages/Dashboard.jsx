import { ArrowRight, ArrowUpRight, Columns3, Eye, Link2, ShieldCheck, Sparkles, Table2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import FeatureCards from '../components/showcase/FeatureCards'
import { card, chip, field, muted, primary } from '../components/ui/styles'
import { useConnection } from '../context/ConnectionContext'
import { getSchema } from '../services/api'

const DEMO_QUESTIONS = [
  'Show me the top 5 products based on total sales',
  'Show total sales by region',
  'Show monthly sales in 2026',
]

const toWorkspace = (question) => `/workspace?q=${encodeURIComponent(question)}`

export default function Dashboard() {
  const { status, message } = useConnection()
  const [tables, setTables] = useState([])
  const [question, setQuestion] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (status !== 'connected') return
    getSchema()
      .then(({ data }) => setTables(data.tables))
      .catch(() => setTables([]))
  }, [status])

  function ask(event) {
    event.preventDefault()
    if (question.trim()) navigate(toWorkspace(question.trim()))
  }

  function followPointer({ currentTarget, clientX, clientY }) {
    const box = currentTarget.getBoundingClientRect()
    currentTarget.style.setProperty('--x', `${clientX - box.left}px`)
    currentTarget.style.setProperty('--y', `${clientY - box.top}px`)
  }

  const columns = tables.flatMap((t) => t.columns)
  const views = tables.filter((t) => t.kind === 'view').length
  const stats = [
    ['Tables & views', tables.length, `${tables.length - views} tables · ${views} views`, Table2],
    ['Columns', columns.length, 'Across all tables', Columns3],
    ['Relationships', columns.filter((c) => c.references).length, 'Foreign keys', Link2],
  ]
  const isDemo = tables.some((t) => t.name === 'sales')

  return (
    <div className="space-y-6">
      <div
        onPointerMove={followPointer}
        className="group relative isolate overflow-hidden rounded-xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/10 via-white to-white p-6 transition duration-300 hover:border-indigo-500/60 hover:shadow-xl hover:shadow-indigo-500/15 motion-safe:hover:-translate-y-0.5 dark:via-panel dark:to-panel"
      >
        {/* Soft light that follows the mouse */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(360px_circle_at_var(--x,50%)_var(--y,0%),rgb(99_102_241/0.18),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <h1 className="text-2xl font-semibold tracking-tight">Welcome to QueryMind</h1>
        <p className={`mt-1 text-sm ${muted}`}>Ask questions about your PostgreSQL database in plain English.</p>
        <form onSubmit={ask} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Sparkles size={16} className="absolute top-3 left-3.5 text-indigo-400" />
            <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={500} aria-label="Your question" placeholder="e.g. Show total sales by region" className={`${field} py-2.5 pl-10`} />
          </div>
          <button type="submit" className={primary}>Ask AI <ArrowRight size={16} /></button>
        </form>
        {isDemo && (
          <div className="mt-3 flex flex-wrap gap-2">
            {DEMO_QUESTIONS.map((q) => <Link key={q} to={toWorkspace(q)} className={chip}>{q}</Link>)}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold">What you can do</h2>
        <FeatureCards />
      </div>

      {status === 'disconnected' && (
        <div className={card}>
          <p className="text-sm">{message}</p>
          <Link to="/connections" className={`mt-3 ${primary}`}>Connect a database <ArrowRight size={16} /></Link>
        </div>
      )}

      {status === 'connected' && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map(([label, value, note, Icon]) => (
              <div key={label} className={card}>
                <div className={`flex items-center justify-between text-xs font-medium ${muted}`}>{label}<Icon size={16} /></div>
                <p className="mt-2 text-2xl font-semibold">{tables.length ? value : '–'}</p>
                <p className={`mt-1 text-[11px] ${muted}`}>{note}</p>
              </div>
            ))}
            <div className={card}>
              <div className={`flex items-center justify-between text-xs font-medium ${muted}`}>Security mode<ShieldCheck size={16} className="text-emerald-500" /></div>
              <p className="mt-2 text-2xl font-semibold text-emerald-600 dark:text-emerald-400">Read-only</p>
              <p className={`mt-1 text-[11px] ${muted}`}>Changes to data are blocked</p>
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Schema overview</h2>
              <Link to="/schema" className="flex items-center gap-1 text-xs text-indigo-500">Open ER Diagram <ArrowUpRight size={14} /></Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tables.map((t) => {
                const view = t.kind === 'view'
                const Icon = view ? Eye : Table2
                return (
                  <Link key={t.name} to={toWorkspace(`Show 10 rows from ${t.name}`)} className={`${card} transition hover:border-indigo-400 dark:hover:border-zinc-600`}>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-mono text-sm font-medium">
                        <Icon size={16} className={view ? 'text-teal-500' : 'text-indigo-400'} /> {t.name}
                      </span>
                      <span className={`rounded px-1.5 py-0.5 text-[10px] ${view ? 'bg-teal-500/15 text-teal-600 dark:text-teal-400' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800'}`}>{t.kind}</span>
                    </div>
                    <p className={`mt-3 text-xs ${muted}`}>{t.columns.length} columns</p>
                  </Link>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
