function cell(value) {
  if (value === null) return ''
  let text = String(value)
  // Stops spreadsheet apps from running text as a formula.
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function downloadCsv(columns, rows) {
  const csv = [columns, ...rows].map((row) => row.map(cell).join(',')).join('\r\n')
  // The first character tells Excel the file is UTF-8.
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'querymind-results.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
