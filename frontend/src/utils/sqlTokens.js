// Splits SQL into coloured pieces. Joining the pieces gives back the same text.
const PATTERN =
  /('(?:[^']|'')*'?)|\b(select|from|where|group|order|by|limit|as|and|or|not|in|is|null|join|left|right|inner|full|outer|on|with|having|distinct|union|all|case|when|then|else|end|desc|asc|between|like|ilike|over|partition|interval|exists|offset)\b|\b(sum|count|avg|min|max|round|coalesce|date_trunc|extract|to_char|rank|row_number|nullif|upper|lower)\b|\b(\d+(?:\.\d+)?)\b/gi

const COLOURS = ['text-sky-300', 'text-indigo-400', 'text-amber-300', 'text-emerald-400']

export function tokenize(sql) {
  const parts = []
  let last = 0
  for (const match of sql.matchAll(PATTERN)) {
    if (match.index > last) parts.push({ text: sql.slice(last, match.index) })
    const group = match.slice(1).findIndex((g) => g !== undefined)
    parts.push({ text: match[0], colour: COLOURS[group] })
    last = match.index + match[0].length
  }
  if (last < sql.length) parts.push({ text: sql.slice(last) })
  return parts
}
