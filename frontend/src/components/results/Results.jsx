import { BarChart3, Table2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { analyse, chartTypes, formatNumber, isAdditive } from '../../utils/chartData'
import { card, muted } from '../ui/styles'
import Chart from './Chart'
import ResultsTable from './ResultsTable'

const MAX_POINTS = 40
const select = 'rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900'

function Summary({ info, measure, name }) {
  const items = info.data.filter((d) => d.values[measure] !== null)
  if (!items.length) return null
  const sorted = [...items].sort((a, b) => b.values[measure] - a.values[measure])
  const stats = [['Highest', sorted[0]], ['Lowest', sorted.at(-1)]]
  const total = items.reduce((sum, d) => sum + d.values[measure], 0)

  return (
    <div className="mb-4 grid gap-3 sm:grid-cols-3">
      {isAdditive(name) && (
        <div className="rounded-xl bg-indigo-50 p-3 dark:bg-indigo-950/50">
          <p className={`text-xs ${muted}`}>Total {name.replace(/^total_/i, '').replaceAll('_', ' ')}</p>
          <p className="text-xl font-semibold">{formatNumber(total)}</p>
        </div>
      )}
      {stats.map(([label, item]) => (
        <div key={label} className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
          <p className={`truncate text-xs ${muted}`}>{label}: {item.label}</p>
          <p className="text-xl font-semibold">{formatNumber(item.values[measure])}</p>
        </div>
      ))}
    </div>
  )
}

export default function Results({ result }) {
  const { columns, rows, row_count, truncated, execution_ms } = result
  const info = useMemo(() => analyse(result), [result])
  const [view, setView] = useState('chart')
  const [picked, setPicked] = useState('')
  const [measureIndex, setMeasureIndex] = useState(0)

  const measure = info?.measures[measureIndex]
  const types = info ? chartTypes(info, measure, columns) : []
  const type = types.includes(picked) ? picked : types[0]
  const showChart = info && view === 'chart'

  const points = info
    ? info.data.slice(0, MAX_POINTS).map((d) => ({ label: d.label, value: d.values[measure] }))
    : []

  const tab = (key, label, Icon) => (
    <button
      type="button"
      onClick={() => setView(key)}
      aria-pressed={view === key}
      className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-sm ${view === key ? 'bg-white shadow-sm dark:bg-slate-700' : muted}`}
    >
      <Icon size={15} /> {label}
    </button>
  )

  return (
    <section className={card}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Results</h2>
          <p className={`text-sm ${muted}`}>
            {row_count} {row_count === 1 ? 'row' : 'rows'} in {execution_ms} ms
            {truncated && ' (showing only the first rows)'}
          </p>
        </div>

        {info && (
          <div className="flex flex-wrap items-center gap-2">
            {showChart && info.measures.length > 1 && (
              <select className={select} value={measureIndex} onChange={(e) => setMeasureIndex(Number(e.target.value))} aria-label="Value to chart">
                {info.measures.map((m, i) => <option key={m} value={i}>{columns[m]}</option>)}
              </select>
            )}
            {showChart && types.length > 1 && (
              <select className={select} value={type} onChange={(e) => setPicked(e.target.value)} aria-label="Chart type">
                {types.map((t) => <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)} chart</option>)}
              </select>
            )}
            <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {tab('chart', 'Chart', BarChart3)}
              {tab('table', 'Table', Table2)}
            </div>
          </div>
        )}
      </div>

      {rows.length === 0 && <p className="text-sm">The query ran, but returned no rows.</p>}

      {/* Totals from a cut-off result would be wrong, so they are hidden. */}
      {info && !truncated && <Summary info={info} measure={measure} name={columns[measure]} />}

      {showChart && (
        <>
          <Chart type={type} data={points} name={columns[measure]} />
          {info.data.length > MAX_POINTS && (
            <p className={`mt-2 text-xs ${muted}`}>Chart shows the first {MAX_POINTS} of {info.data.length}. See the table for all rows.</p>
          )}
        </>
      )}

      {!showChart && rows.length > 0 && <ResultsTable columns={columns} rows={rows} />}
    </section>
  )
}
