import { useConnection } from '../context/ConnectionContext'

const STYLES = {
  checking: ['bg-amber-500', 'Checking...'],
  connected: ['bg-emerald-500', 'Database connected'],
  disconnected: ['bg-red-500', 'Not connected'],
}

export default function StatusBadge() {
  const { status } = useConnection()
  const [color, label] = STYLES[status]

  return (
    <span className="flex items-center gap-2 text-sm">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      {label}
    </span>
  )
}
