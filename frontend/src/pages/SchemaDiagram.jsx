import { useEffect, useState } from 'react'
import ErDiagram from '../components/erd/ErDiagram'
import { errorMessage, getSchema } from '../services/api'

export default function SchemaDiagram() {
  const [tables, setTables] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getSchema()
      .then(({ data }) => setTables(data.tables))
      .catch((err) => setError(errorMessage(err)))
  }, [])

  return (
    <>
      <h1 className="text-2xl font-bold">ER Diagram</h1>
      <p className="mt-1 mb-4 text-sm text-slate-500 dark:text-slate-400">
        Gold key: primary key. Blue link: foreign key. Arrows point to the table holding the foreign key.
      </p>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {!error && !tables && <p className="text-sm">Loading schema...</p>}
      {tables?.length === 0 && <p className="text-sm">No readable tables found.</p>}
      {tables?.length > 0 && <ErDiagram tables={tables} />}
    </>
  )
}
