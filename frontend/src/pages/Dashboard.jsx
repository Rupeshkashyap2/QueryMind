import { ArrowRight, Columns3, Eye, Link2, Table2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import { card, muted, primary } from '../components/ui/styles'
import { useConnection } from '../context/ConnectionContext'
import { getSchema } from '../services/api'

const DEMO_QUESTIONS = [
  'Show me the top 5 products based on total sales',
  'Show total sales by region',
  'Show monthly sales in 2026',
]

export default function Dashboard() {
  const { status, message } = useConnection()
  const [tables, setTables] = useState([])

  useEffect(() => {
    if (status !== 'connected') return
    getSchema()
      .then(({ data }) => setTables(data.tables))
      .catch(() => setTables([]))
  }, [status])

  const columns = tables.flatMap((t) => t.columns)
  const stats = [
    ['Tables', tables.filter((t) => t.kind === 'table').length, Table2],
    ['Views', tables.filter((t) => t.kind === 'view').length, Eye],
    ['Columns', columns.length, Columns3],
    ['Relationships', columns.filter((c) => c.references).length, Link2],
  ]
  const isDemo = tables.some((t) => t.name === 'sales')

  return (
    <>
      <PageHeader title="Welcome to QueryMind">Ask questions about your database in plain English.</PageHeader>

      {status === 'disconnected' && (
        <div className={card}>
          <p className="text-sm">{message}</p>
          <Link to="/connections" className={`mt-3 ${primary}`}>
            Connect a database <ArrowRight size={16} />
          </Link>
        </div>
      )}

      {status !== 'disconnected' && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map(([label, value, Icon]) => (
              <div key={label} className={card}>
                <div className={`flex items-center justify-between text-sm ${muted}`}>
                  {label}
                  <Icon size={18} className="text-indigo-500" />
                </div>
                <p className="mt-2 text-3xl font-semibold">{tables.length ? value : '–'}</p>
              </div>
            ))}
          </div>

          {isDemo && (
            <>
              <h2 className="mt-8 mb-3 font-semibold">Try a question</h2>
              <div className="grid gap-4 md:grid-cols-3">
                {DEMO_QUESTIONS.map((q) => (
                  <Link key={q} to={`/workspace?q=${encodeURIComponent(q)}`} className={`${card} group flex items-start justify-between gap-3 text-sm hover:border-indigo-400`}>
                    {q}
                    <ArrowRight size={16} className="shrink-0 text-slate-400 group-hover:text-indigo-500" />
                  </Link>
                ))}
              </div>
            </>
          )}

          <h2 className="mt-8 mb-3 font-semibold">Your tables</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tables.map((t) => (
              <Link key={t.name} to="/schema" className={`${card} flex items-center justify-between py-3 hover:border-indigo-400`}>
                <span className="font-mono text-sm">{t.name}</span>
                <span className={`text-xs ${muted}`}>
                  {t.kind === 'view' ? 'view · ' : ''}{t.columns.length} columns
                </span>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  )
}
