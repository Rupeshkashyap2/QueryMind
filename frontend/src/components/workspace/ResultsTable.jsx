function format(value) {
  if (value === null) return <span className="text-slate-400 italic">null</span>
  // Small numbers stay plain, so a year shows as 2026 and not 2,026.
  if (typeof value === 'number' && Math.abs(value) >= 10000) return value.toLocaleString('en-IN')
  return String(value)
}

export default function ResultsTable({ result }) {
  const { columns, rows, row_count, truncated, execution_ms } = result

  return (
    <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 p-4">
        <h2 className="font-semibold">Results</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {row_count} {row_count === 1 ? 'row' : 'rows'} in {execution_ms} ms
          {truncated && ' (showing only the first rows)'}
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="px-4 pb-4 text-sm">The query ran, but returned no rows.</p>
      ) : (
        <div className="max-h-[28rem] overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800">
              <tr>
                {columns.map((column, i) => (
                  <th key={i} className="px-4 py-2 text-left font-semibold whitespace-nowrap">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, r) => (
                <tr key={r} className="border-t border-slate-100 dark:border-slate-800">
                  {row.map((value, c) => (
                    <td key={c} className="px-4 py-2 whitespace-nowrap">
                      {format(value)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
