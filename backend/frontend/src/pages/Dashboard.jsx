import { Link } from 'react-router-dom'
import { useConnection } from '../context/ConnectionContext'

export default function Dashboard() {
  const { status, tables, message } = useConnection()

  return (
    <>
      <h1 className="text-2xl font-bold">Welcome to QueryMind</h1>
      <p className="mt-1 text-slate-500 dark:text-slate-400">
        Ask questions about your database in plain English.
      </p>

      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-semibold">Database</h2>
        {status === 'checking' && <p className="mt-2 text-sm">Checking connection...</p>}
        {status === 'connected' && (
          <>
            <p className="mt-2 text-sm">{tables.length} tables and views available</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {tables.map((name) => (
                <li key={name} className="rounded-md bg-slate-100 px-2 py-1 font-mono text-sm dark:bg-slate-800">
                  {name}
                </li>
              ))}
            </ul>
          </>
        )}
        {status === 'disconnected' && (
          <p className="mt-2 text-sm">
            {message}{' '}
            <Link to="/connections" className="text-indigo-600 underline dark:text-indigo-400">
              Connect a database
            </Link>
          </p>
        )}
      </section>
    </>
  )
}
