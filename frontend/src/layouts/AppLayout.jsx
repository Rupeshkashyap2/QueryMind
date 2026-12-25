import { NavLink, Outlet } from 'react-router-dom'
import StatusBadge from '../components/StatusBadge'
import ThemeToggle from '../components/ThemeToggle'

const LINKS = [
  ['/', 'Dashboard'],
  ['/connections', 'Database Connections'],
  ['/schema', 'ER Diagram'],
  ['/workspace', 'Query Workspace'],
  ['/history', 'Query History'],
  ['/analytics', 'Analytics'],
  ['/settings', 'Settings'],
]

const linkStyle = ({ isActive }) =>
  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
    isActive
      ? 'bg-indigo-600 text-white'
      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
  }`

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex dark:bg-slate-950 dark:text-slate-100">
      <aside className="border-b border-slate-200 bg-white p-4 md:w-60 md:shrink-0 md:border-r md:border-b-0 dark:border-slate-800 dark:bg-slate-900">
        <p className="mb-4 px-3 text-xl font-bold">QueryMind</p>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end className={linkStyle}>
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-end gap-4 border-b border-slate-200 px-6 py-3 dark:border-slate-800">
          <StatusBadge />
          <ThemeToggle />
        </header>
        <main className="mx-auto max-w-7xl p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
