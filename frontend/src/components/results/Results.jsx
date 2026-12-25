import { toPng } from 'html-to-image'
import { BarChart3, Download, Image, Table2 } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import useIsDark from '../../hooks/useIsDark'
import { analyse, chartTypes, formatNumber, isAdditive } from '../../utils/chartData'
import { downloadCsv } from '../../utils/csv'
import { card, muted, secondary } from '../ui/styles'
import Chart from './Chart'
import ResultsTable from './ResultsTable'

const MAX_POINTS = 40
const select = 'rounded-lg border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-700 dark:bg-panel'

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
        <div key={label} className="rounded-xl bg-zinc-100 p-3 dark:bg-zinc-800">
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
  const [imageError, setImageError] = useState('')
  const chartRef = useRef(null)
  const dark = useIsDark()

  const measure = info?.measures[measureIndex]
  const types = info ? chartTypes(info, measure, columns) : []
  const type = types.includes(picked) ? picked : types[0]
  const showChart = info && view === 'chart'

  const points = info
    ? info.data.slice(0, MAX_POINTS).map((d) => ({ label: d.label, value: d.values[measure] }))
    : []

  async function downloadChart() {
    setImageError('')
    try {
      const link = document.createElement('a')
      // pixelRatio 2 keeps the text sharp when the image is pasted into slides.
      link.href = await toPng(chartRef.current, { backgroundColor: dark ? '#111114' : '#ffffff', pixelRatio: 2 })
      link.download = 'querymind-chart.png'
      link.click()
    } catch {
      setImageError('Could not create the image. Please try again.')
    }
  }

  const tab = (key, label, Icon) => (
    <button
      type="button"
      onClick={() => setView(key)}
      aria-pressed={view === key}
      className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-sm ${view === key ? 'bg-white shadow-sm dark:bg-zinc-700' : muted}`}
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

        <div className="flex flex-wrap items-center gap-2">
        {info && (
          <>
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
            <div className="flex rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
              {tab('chart', 'Chart', BarChart3)}
              {tab('table', 'Table', Table2)}
            </div>
          </>
        )}
          {showChart && (
            <button type="button" onClick={downloadChart} className={secondary}>
              <Image size={14} /> PNG
            </button>
          )}
          <button type="button" onClick={() => downloadCsv(columns, rows)} disabled={!rows.length} className={secondary}>
            <Download size={14} /> CSV
          </button>
        </div>
      </div>

      {imageError && <p role="alert" className="mb-3 text-sm text-red-600 dark:text-red-400">{imageError}</p>}

      {rows.length === 0 && <p className="text-sm">The query ran, but returned no rows.</p>}

      {/* Totals from a cut-off result would be wrong, so they are hidden. */}
      {info && !truncated && <Summary info={info} measure={measure} name={columns[measure]} />}

      {showChart && (
        /* Everything inside this box goes into the downloaded image. */
        <div ref={chartRef} className="p-3">
          <p className="mb-3 text-sm font-medium">{columns[measure].replaceAll('_', ' ')}</p>
          <Chart type={type} data={points} name={columns[measure]} />
          {(info.data.length > MAX_POINTS || truncated) && (
            <p className={`mt-2 text-xs ${muted}`}>
              {info.data.length > MAX_POINTS ? `Chart shows the first ${MAX_POINTS} of ${info.data.length} points.` : 'Chart shows only the first rows of the result.'}
            </p>
          )}
        </div>
      )}

      {!showChart && rows.length > 0 && <ResultsTable columns={columns} rows={rows} />}
    </section>
  )
}
