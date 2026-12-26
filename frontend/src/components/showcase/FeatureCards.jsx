import { BarChart3, Download, History, MessageSquareText, Network, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { card, muted } from '../ui/styles'

const FEATURES = [
  ['/workspace', MessageSquareText, 'Ask your data', 'Turn a question into SQL you can review and edit.'],
  ['/workspace', BarChart3, 'Instant charts', 'See results as bar, line, area or pie charts.'],
  ['/schema', Network, 'ER diagram', 'Explore tables, keys and how they connect.'],
  ['/history', History, 'Query history', 'Search, reopen and reuse earlier queries.'],
  ['/workspace', Download, 'Export', 'Save results as CSV and charts as PNG.'],
  ['/settings', ShieldCheck, 'Read-only safety', 'Every query is checked before it runs.'],
]

// Turns the card a little towards the mouse.
function tilt({ currentTarget, clientX, clientY }) {
  const box = currentTarget.getBoundingClientRect()
  const x = (clientX - box.left) / box.width - 0.5
  const y = (clientY - box.top) / box.height - 0.5
  currentTarget.style.setProperty('--rx', `${-y * 12}deg`)
  currentTarget.style.setProperty('--ry', `${x * 12}deg`)
}

function reset({ currentTarget }) {
  currentTarget.style.removeProperty('--rx')
  currentTarget.style.removeProperty('--ry')
}

export default function FeatureCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {FEATURES.map(([to, Icon, title, text], i) => (
        <div key={title} className="enter" style={{ animationDelay: `${i * 0.08}s` }}>
          <Link to={to} onPointerMove={tilt} onPointerLeave={reset} className={`tilt ${card} block h-full hover:border-indigo-400 hover:shadow-xl hover:shadow-indigo-500/15`}>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
              <Icon size={20} />
            </span>
            <h3 className="mt-3 text-sm font-semibold">{title}</h3>
            <p className={`mt-1 text-xs ${muted}`}>{text}</p>
          </Link>
        </div>
      ))}
    </div>
  )
}
