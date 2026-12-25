import { useEffect, useState } from 'react'
import { errorMessage, getSchema } from '../../services/api'

export default function SchemaExplorer() {
  const [tables, setTables] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getSchema()
      .then(({ data }) => setTables(data.tables))
      .catch((err) => setError(errorMessage(err)))
  }, [])

  return (
    <aside className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-2 font-semibold">Schema</h2>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {!error && !tables && <p className="text-sm">Loading...</p>}

      {tables?.map((table) => (
        <details key={table.name} className="py-1">
          <summary className="cursor-pointer font-mono text-sm">
            {table.name}
            {table.kind === 'view' && <span className="ml-1 text-xs text-teal-600">view</span>}
          </summary>
          <ul className="mt-1 ml-4 space-y-0.5">
            {table.columns.map((column) => (
              <li key={column.name} className="flex justify-between gap-2 text-xs">
                <span>{column.name}</span>
                <span className="truncate font-mono text-slate-400">{column.type}</span>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </aside>
  )
}
