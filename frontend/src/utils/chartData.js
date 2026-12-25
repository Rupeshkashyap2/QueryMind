// Decides what can be charted from any query result.
const TIME_NAME = /(^|_)(year|month|quarter|week|day|date)$/i
const ID_NAME = /(^|_)id$/i
const ADDITIVE = /(total|sum|sales|revenue|amount|count|quantity|orders)/i
const NOT_ADDITIVE = /(avg|average|mean|price|rate|percent|ratio|max|min)/i
const ISO_DATE = /^\d{4}-\d{2}-\d{2}/
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const isAdditive = (name) => ADDITIVE.test(name) && !NOT_ADDITIVE.test(name)

export const formatNumber = (n) => n.toLocaleString('en-IN', { maximumFractionDigits: 2 })

export function analyse({ columns, rows }) {
  if (rows.length < 2) return null

  const isNumber = (i) =>
    rows.some((r) => r[i] !== null) && rows.every((r) => r[i] === null || typeof r[i] === 'number')

  const measures = []
  const labels = []
  columns.forEach((name, i) => {
    if (ID_NAME.test(name)) return
    if (isNumber(i) && !TIME_NAME.test(name)) measures.push(i)
    else labels.push(i)
  })
  if (!measures.length || !labels.length) return null

  // Dates such as 2026-01-01 become "Jan 2026" when every value is a month start.
  const monthly = (i) => rows.every((r) => /^\d{4}-\d{2}-01/.test(String(r[i])))
  const format = (i) => {
    const byMonth = monthly(i)
    return (value) => {
      const text = String(value)
      if (!ISO_DATE.test(text)) return text
      return byMonth ? `${MONTHS[Number(text.slice(5, 7)) - 1]} ${text.slice(0, 4)}` : text.slice(0, 10)
    }
  }
  const formats = labels.map(format)

  const isTime = labels.some((i) => TIME_NAME.test(columns[i]) || rows.every((r) => ISO_DATE.test(String(r[i]))))
  const ordered = [...rows]
  if (isTime) {
    ordered.sort((a, b) => {
      for (const i of labels) {
        const diff = String(a[i]).localeCompare(String(b[i]), undefined, { numeric: true })
        if (diff) return diff
      }
      return 0
    })
  }

  const data = ordered.map((row) => ({
    label: labels.map((i, n) => formats[n](row[i])).join(' · '),
    values: row,
  }))
  // Repeated labels would give a misleading chart.
  if (new Set(data.map((d) => d.label)).size !== data.length) return null

  return { data, measures, isTime }
}

export function chartTypes(info, measure, columns) {
  const types = info.isTime ? ['line', 'area', 'bar'] : ['bar']
  const values = info.data.map((d) => d.values[measure])
  const isShare =
    !info.isTime && isAdditive(columns[measure]) && values.length <= 6 &&
    values.every((v) => v >= 0) && values.some((v) => v > 0)
  if (isShare) types.push('pie')
  return types
}
