import { ShieldCheck } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import ThemeToggle from '../components/ThemeToggle'
import { card, muted } from '../components/ui/styles'

const RULES = [
  ['Read-only queries', 'Always on. Only SELECT can run.'],
  ['Row limit', 'Set by the backend (500 by default).'],
  ['Query timeout', 'Set by the backend (5 seconds by default).'],
]

export default function Settings() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Settings">Appearance and safety rules.</PageHeader>
      <div className={`${card} divide-y divide-zinc-200 dark:divide-zinc-800`}>
        <div className="flex items-center justify-between gap-4 pb-4">
          <div>
            <p className="text-sm font-medium">Theme</p>
            <p className={`text-xs ${muted}`}>Switch between light and dark.</p>
          </div>
          <ThemeToggle />
        </div>
        {RULES.map(([name, text]) => (
          <div key={name} className="flex items-center justify-between gap-4 py-4 last:pb-0">
            <div>
              <p className="text-sm font-medium">{name}</p>
              <p className={`text-xs ${muted}`}>{text}</p>
            </div>
            <ShieldCheck size={18} className="text-emerald-500" />
          </div>
        ))}
      </div>
    </div>
  )
}
