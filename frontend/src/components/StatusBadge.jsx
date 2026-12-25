import { Link } from 'react-router-dom'
import { useConnection } from '../context/ConnectionContext'

const STYLES = {
  checking: ['bg-amber-400', 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400', 'Checking...'],
  connected: ['bg-emerald-400', 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400', 'Database connected'],
  disconnected: ['bg-red-400', 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400', 'Not connected'],
}

export default function StatusBadge() {
  const { status } = useConnection()
  const [dot, pill, label] = STYLES[status]

  return (
    <Link to="/connections" className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${pill}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </Link>
  )
}
