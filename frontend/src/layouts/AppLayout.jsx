import {
  BarChart3, Database, History, LayoutDashboard, PanelLeftClose, PanelLeftOpen,
  Settings, Share2, Sparkles, TerminalSquare,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import StatusBadge from '../components/StatusBadge'
import ThemeToggle from '../components/ThemeToggle'

const LINKS = [
  ['/', 'Dashboard', LayoutDashboard],
  ['/connections', 'Database Connections', Database],
  ['/schema', 'ER Diagram', Share2],
  ['/workspace', 'Query Workspace', TerminalSquare],
  ['/history', 'Query History', History],
  ['/analytics', 'Analytics', BarChart3],
  ['/settings', 'Settings', Settings],
]

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)

  const linkStyle = ({ isActive }) =>
    `flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium ${
      isActive
        ? 'bg-indigo-600 text-white shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
    }`

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex dark:bg-slate-950 dark:text-slate-100">
      <aside
        className={`border-b border-slate-200 bg-white p-3 md:sticky md:top-0 md:h-screen md:shrink-0 md:border-r md:border-b-0 dark:border-slate-800 dark:bg-slate-900 ${
          collapsed ? 'md:w-[4.25rem]' : 'md:w-60'
        }`}
      >
        <div className="mb-4 flex items-center gap-2 px-1">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
            <Sparkles size={18} />
          </span>
          {!collapsed && <span className="text-lg font-bold tracking-tight">QueryMind</span>}
        </div>

        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {LINKS.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end className={linkStyle} title={label} aria-label={label}>
              <Icon size={18} className="shrink-0" />
              <span className={collapsed ? 'md:hidden' : ''}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="mt-4 hidden rounded-xl p-2 text-slate-400 hover:bg-slate-100 md:block dark:hover:bg-slate-800"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-end gap-4 border-b border-slate-200 bg-white/60 px-6 py-3 dark:border-slate-800 dark:bg-slate-900/40">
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
