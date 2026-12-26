import {
  BarChart3, ChevronRight, Database, History, LayoutDashboard, LogOut, Network,
  Settings, ShieldCheck, Sparkles, Terminal,
} from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import StatusBadge from '../components/StatusBadge'
import ThemeToggle from '../components/ThemeToggle'
import { useAuth } from '../components/AuthGate'
import { useConnection } from '../context/ConnectionContext'

const GROUPS = [
  ['Workspace', [
    ['/', 'Dashboard', LayoutDashboard],
    ['/workspace', 'Query Workspace', Terminal],
    ['/history', 'Query History', History],
  ]],
  ['Schema & data', [
    ['/connections', 'Database Connections', Database],
    ['/schema', 'ER Diagram', Network],
    ['/analytics', 'Analytics', BarChart3],
  ]],
  ['System', [['/settings', 'Settings', Settings]]],
]

const linkStyle = ({ isActive }) =>
  `flex items-center gap-2.5 whitespace-nowrap rounded-lg border px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'border-indigo-500/30 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
      : 'border-transparent text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100'
  }`

export default function AppLayout() {
  const { pathname } = useLocation()
  const { status, tables } = useConnection()
  const { signOut } = useAuth()
  const title = GROUPS.flatMap(([, links]) => links).find(([to]) => to === pathname)?.[1] ?? 'Page not found'

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 md:flex dark:bg-zinc-950 dark:text-zinc-100">
      <aside className="flex flex-col border-b border-zinc-200 bg-white md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:border-r md:border-b-0 dark:border-zinc-800 dark:bg-panel">
        <div className="flex h-14 items-center gap-2.5 border-zinc-200 px-5 md:border-b dark:border-zinc-800">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/20 text-indigo-500 dark:text-indigo-400">
            <Sparkles size={16} />
          </span>
          <span className="font-semibold tracking-tight">QueryMind</span>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 md:block md:flex-1 md:space-y-5 md:overflow-y-auto">
          {GROUPS.map(([group, links]) => (
            <div key={group} className="flex gap-1 md:block md:space-y-0.5">
              <p className="hidden px-3 pb-1 text-[10px] font-semibold tracking-wider text-zinc-500 uppercase md:block">{group}</p>
              {links.map(([to, label, Icon]) => (
                <NavLink key={to} to={to} end className={linkStyle}>
                  <Icon size={16} className="shrink-0" /> {label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {status === 'connected' && (
          <div className="hidden border-t border-zinc-200 p-3 md:block dark:border-zinc-800">
            <div className="flex items-center gap-2.5 rounded-lg border border-zinc-200 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/80">
              <ShieldCheck size={16} className="text-emerald-500" />
              <div>
                <p className="text-xs font-medium">{tables.length} tables and views</p>
                <p className="text-[11px] text-zinc-500">Read-only queries</p>
              </div>
            </div>
          </div>
        )}
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex h-14 items-center justify-between gap-3 border-b border-zinc-200 bg-white/60 px-6 dark:border-zinc-800 dark:bg-panel/60">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <span className="hidden text-zinc-500 sm:inline">QueryMind</span>
            <ChevronRight size={14} className="hidden text-zinc-500 sm:inline" />
            <span className="truncate font-medium">{title}</span>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge />
            <ThemeToggle />
            {signOut && (
              <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="rounded-lg border border-zinc-200 p-2 text-zinc-500 hover:text-zinc-900 dark:border-zinc-800 dark:hover:text-zinc-100">
                <LogOut size={16} />
              </button>
            )}
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
