function format(value) {
  if (value === null) return <span className="text-slate-400 italic">null</span>
  // Small numbers stay plain, so a year shows as 2026 and not 2,026.
  if (typeof value === 'number' && Math.abs(value) >= 10000) return value.toLocaleString('en-IN')
  return String(value)
}

export default function ResultsTable({ columns, rows }) {
  return (
    <div className="max-h-[28rem] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800">
          <tr>
            {columns.map((column, i) => (
              <th key={i} className="px-4 py-2 text-left font-semibold whitespace-nowrap">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="border-t border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50">
              {row.map((value, c) => (
                <td key={c} className={`px-4 py-2 whitespace-nowrap ${typeof value === 'number' ? 'tabular-nums' : ''}`}>
                  {format(value)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
