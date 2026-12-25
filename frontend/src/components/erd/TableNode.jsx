import { Handle, Position } from '@xyflow/react'
import { NODE_WIDTH } from './buildGraph'

function KeyIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-amber-500" fill="none" stroke="currentColor" strokeWidth="2.5" aria-label="Primary key">
      <circle cx="8" cy="15" r="4" />
      <path d="M11 12l9-9M17 6l3 3" />
    </svg>
  )
}

function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-sky-500" fill="none" stroke="currentColor" strokeWidth="2.5" aria-label="Foreign key">
      <path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" />
    </svg>
  )
}

export default function TableNode({ data }) {
  const header = data.kind === 'view' ? 'bg-teal-600' : 'bg-indigo-600'

  return (
    <div
      style={{ width: NODE_WIDTH }}
      className="rounded-xl border border-slate-300 bg-white text-slate-900 shadow-md dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
    >
      <div className={`flex h-10 items-center justify-between rounded-t-xl px-3 font-semibold text-white ${header}`}>
        {data.name}
        {data.kind === 'view' && <span className="text-xs font-normal">view</span>}
      </div>

      {data.columns.map((column) => (
        <div
          key={column.name}
          className="relative flex h-[30px] items-center gap-2 border-t border-slate-100 px-3 text-xs dark:border-slate-800"
        >
          <Handle type="target" position={Position.Left} id={`in-${column.name}`} isConnectable={false} className="!opacity-0" />
          <span className="flex w-8 gap-0.5">
            {column.primary_key && <KeyIcon />}
            {column.references && <LinkIcon />}
          </span>
          <span className={`truncate ${column.primary_key ? 'font-semibold' : ''}`}>{column.name}</span>
          <span className="ml-auto truncate font-mono text-[10px] text-slate-400">{column.type}</span>
          <Handle type="source" position={Position.Right} id={`out-${column.name}`} isConnectable={false} className="!opacity-0" />
        </div>
      ))}
    </div>
  )
}
