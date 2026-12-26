import { BarChart3, Database, MessageSquareText, Network, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'

const BARS = [92, 74, 61, 46, 38]

function AskScene() {
  return (
    <div className="space-y-3">
      <p className="enter ml-auto w-fit rounded-xl bg-indigo-600 px-3 py-2 text-sm text-white">Show total sales by region</p>
      <pre className="enter rounded-lg bg-zinc-950 p-3 font-mono text-xs leading-6 text-zinc-200 [animation-delay:0.5s]">
        <span className="text-indigo-400">SELECT</span> region, <span className="text-amber-300">SUM</span>(sales){'\n'}
        <span className="text-indigo-400">FROM</span> sales{'\n'}
        <span className="text-indigo-400">GROUP BY</span> region;
      </pre>
    </div>
  )
}

function ChartScene() {
  return (
    <div className="flex h-36 items-end gap-3 border-b border-zinc-300 px-2 dark:border-zinc-700">
      {BARS.map((height, i) => (
        <div key={height} className="grow flex-1 rounded-t bg-indigo-500" style={{ height: `${height}%`, animationDelay: `${i * 0.12}s` }} />
      ))}
    </div>
  )
}

function Box({ x, y, name }) {
  return (
    <g>
      <rect x={x} y={y} width="80" height="34" rx="8" className="fill-indigo-600" />
      <text x={x + 40} y={y + 21} textAnchor="middle" className="fill-white text-[11px]">{name}</text>
    </g>
  )
}

function DiagramScene() {
  return (
    <svg viewBox="0 0 300 140" className="h-36 w-full" role="img" aria-label="Linked database tables">
      <path d="M90 37 H130 V70 H110" className="draw fill-none stroke-zinc-400" />
      <path d="M190 70 H210 V37 M190 70 H210 V107" className="draw fill-none stroke-zinc-400 [animation-delay:0.4s]" />
      <Box x={10} y={20} name="customers" />
      <Box x={110} y={53} name="orders" />
      <Box x={200} y={3} name="payments" />
      <Box x={200} y={103} name="order_items" />
    </svg>
  )
}

function SafetyScene() {
  return (
    <div className="space-y-3">
      <p className="enter rounded-lg bg-zinc-950 p-3 font-mono text-xs text-red-300">DELETE FROM customers;</p>
      <p className="enter flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700 [animation-delay:0.6s] dark:text-emerald-300">
        <ShieldCheck size={18} /> Blocked: only SELECT queries are allowed.
      </p>
    </div>
  )
}

const SCENES = [
  ['Ask in plain English', MessageSquareText, AskScene],
  ['See it as a chart', BarChart3, ChartScene],
  ['Explore how tables link', Network, DiagramScene],
  ['Stay read-only', ShieldCheck, SafetyScene],
]

export default function Showcase() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    // No automatic movement for people who turned animation off.
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => setActive((i) => (i + 1) % SCENES.length), 4000)
    return () => clearInterval(timer)
  }, [paused])

  const [title, Icon, Scene] = SCENES[active]

  return (
    <div className="relative w-full max-w-lg" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <div aria-hidden="true" className="floor pointer-events-none absolute inset-x-[-20%] -bottom-10 h-56" />

      <div className="scene relative">
        <div className="stage rounded-2xl border border-indigo-500/30 bg-white/90 p-5 shadow-2xl shadow-indigo-500/20 dark:bg-panel/90">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold">
            <Icon size={18} className="text-indigo-500" /> {title}
            <span className="ml-auto rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-500 dark:bg-zinc-800">Example</span>
          </div>
          <div key={active} className="layer-front min-h-40">
            <Scene />
          </div>
        </div>
        <span aria-hidden="true" className="float absolute -top-5 -right-3 rounded-2xl bg-indigo-600 p-3 text-white shadow-xl">
          <Database size={22} />
        </span>
      </div>

      <div className="relative mt-6 flex justify-center gap-2">
        {SCENES.map(([name], i) => (
          <button key={name} type="button" onClick={() => setActive(i)} aria-label={`Show: ${name}`} aria-pressed={i === active} className={`h-2 rounded-full transition-all ${i === active ? 'w-8 bg-indigo-500' : 'w-2 bg-zinc-400/60'}`} />
        ))}
      </div>
    </div>
  )
}
