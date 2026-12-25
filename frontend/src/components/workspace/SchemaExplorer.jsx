import { ChevronRight, KeyRound, Link2, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { errorMessage, getSchema } from '../../services/api'
import { card, field, muted } from '../ui/styles'

export default function SchemaExplorer({ onPick }) {
  const [tables, setTables] = useState(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    getSchema()
      .then(({ data }) => setTables(data.tables))
      .catch((err) => setError(errorMessage(err)))
  }, [])

  const query = search.trim().toLowerCase()
  const shown = tables?.filter(
    (t) => t.name.toLowerCase().includes(query) || t.columns.some((c) => c.name.toLowerCase().includes(query)),
  )

  return (
    <aside className={card}>
      <h2 className="font-semibold">Schema</h2>
      <p className={`mb-3 text-xs ${muted}`}>Click a column to add it to your question.</p>
      <div className="relative mb-2">
        <Search size={15} className="absolute top-2.5 left-3 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search" aria-label="Search schema" className={`${field} pl-9`} />
      </div>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {!error && !tables && <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />}

      {shown?.map((table) => (
        <details key={table.name} className="group py-1">
          <summary className="flex cursor-pointer list-none items-center gap-1 font-mono text-sm">
            <ChevronRight size={14} className="transition-transform group-open:rotate-90" />
            {table.name}
            {table.kind === 'view' && <span className="text-xs text-teal-600">view</span>}
          </summary>
          <ul className="mt-1 ml-4">
            {table.columns.map((column) => (
              <li key={column.name}>
                <button type="button" onClick={() => onPick(column.name)} className="flex w-full items-center gap-1.5 rounded px-1 py-0.5 text-left text-xs hover:bg-indigo-50 dark:hover:bg-slate-800">
                  {column.primary_key && <KeyRound size={11} className="text-amber-500" />}
                  {column.references && <Link2 size={11} className="text-sky-500" />}
                  <span>{column.name}</span>
                  <span className="ml-auto truncate font-mono text-slate-400">{column.type}</span>
                </button>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </aside>
  )
}
