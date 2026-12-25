import { useEffect, useState } from 'react'
import Chart from '../components/results/Chart'
import PageHeader from '../components/ui/PageHeader'
import { card, muted } from '../components/ui/styles'
import { errorMessage, getAnalytics } from '../services/api'

export default function Analytics() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getAnalytics()
      .then((response) => setData(response.data))
      .catch((err) => setError(errorMessage(err)))
  }, [])

  const stats = data && [
    ['Queries run', data.total],
    ['Success rate', data.total ? `${Math.round((data.succeeded / data.total) * 100)}%` : '–'],
    ['Failed or blocked', data.failed],
    ['Average time', data.average_ms === null ? '–' : `${data.average_ms} ms`],
  ]

  return (
    <>
      <PageHeader title="Analytics">Based on your saved query history.</PageHeader>

      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      {data && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map(([label, value]) => (
              <div key={label} className={card}>
                <p className={`text-xs font-medium ${muted}`}>{label}</p>
                <p className="mt-2 text-2xl font-semibold">{value}</p>
              </div>
            ))}
          </div>

          {data.total === 0 ? (
            <p className={`${card} text-sm ${muted}`}>Run a few queries to see charts here.</p>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              <section className={`${card} min-w-0`}>
                <h2 className="mb-4 text-sm font-semibold">Queries per day (last 14 days)</h2>
                {/* "2026-12-26" is shown as "26/12" */}
                <Chart type="bar" name="Queries" data={data.per_day.map((d) => ({ label: `${d.label.slice(8)}/${d.label.slice(5, 7)}`, value: d.value }))} />
              </section>
              <section className={`${card} min-w-0`}>
                <h2 className="mb-4 text-sm font-semibold">Most queried tables</h2>
                {data.top_tables.length ? (
                  <Chart type="bar" name="Successful queries" data={data.top_tables} />
                ) : (
                  <p className={`text-sm ${muted}`}>No successful query has read a table yet.</p>
                )}
              </section>
            </div>
          )}
        </div>
      )}
    </>
  )
}
