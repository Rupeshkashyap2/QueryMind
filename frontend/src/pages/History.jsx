import { Search, SquareArrowOutUpRight, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import { card, field, muted, secondary } from '../components/ui/styles'
import { deleteHistory, errorMessage, getHistory } from '../services/api'

const when = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
const badge = {
  success: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  error: 'bg-red-500/10 text-red-600 dark:text-red-400',
}

export default function History() {
  const [search, setSearch] = useState('')
  const [items, setItems] = useState(null) // null while loading
  const [error, setError] = useState('')

  useEffect(() => {
    let current = true // ignore answers to an older search
    const timer = setTimeout(() => {
      getHistory(search)
        .then(({ data }) => {
          if (!current) return
          setItems(data.items)
          setError('')
        })
        .catch((err) => current && setError(errorMessage(err)))
    }, 250)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [search])

  async function remove(item) {
    if (!window.confirm('Delete this query from history?')) return
    try {
      await deleteHistory(item.id)
      setItems((list) => list.filter((i) => i.id !== item.id))
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <>
      <PageHeader title="Query History">Your last 100 queries. Result rows are not saved.</PageHeader>

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute top-3 left-3 text-zinc-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search history" placeholder="Search questions or SQL" maxLength={200} className={`${field} pl-9`} />
      </div>

      {error && <p role="alert" className="mb-3 text-sm text-red-600 dark:text-red-400">{error}</p>}

      {items?.length === 0 && (
        <p className={`${card} text-sm ${muted}`}>
          {search ? 'No query matches your search.' : 'No queries yet. Run one in the Query Workspace and it appears here.'}
        </p>
      )}

      <ul className="space-y-3">
        {items?.map((item) => (
          <li key={item.id} className={card}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium break-words">{item.question || 'SQL without a question'}</p>
                <p className={`mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs ${muted}`}>
                  <span className={`rounded-full px-2 py-0.5 font-medium ${badge[item.status]}`}>{item.status === 'success' ? 'Success' : 'Failed'}</span>
                  <span>{when.format(new Date(item.created_at))}</span>
                  <span>{item.database_name}</span>
                  {item.status === 'success' && <span>{item.row_count} {item.row_count === 1 ? 'row' : 'rows'} · {item.execution_ms} ms</span>}
                </p>
              </div>
              <div className="flex gap-2">
                <Link to="/workspace" state={{ question: item.question, sql: item.sql }} className={secondary}>
                  <SquareArrowOutUpRight size={14} /> Open
                </Link>
                <button type="button" onClick={() => remove(item)} className={secondary} aria-label={`Delete: ${item.question || item.sql}`}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
            <pre className="mt-3 max-h-28 overflow-auto rounded-lg bg-zinc-100 p-3 font-mono text-xs whitespace-pre-wrap dark:bg-zinc-950">{item.sql}</pre>
            {item.error && <p className="mt-2 text-xs text-red-600 dark:text-red-400">{item.error}</p>}
          </li>
        ))}
      </ul>
    </>
  )
}
