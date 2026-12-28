import { describe, expect, it } from 'vitest'
import { analyse, chartTypes } from './chartData'
import { parseConnectionUri } from './connectionUri'
import { tokenize } from './sqlTokens'

describe('parseConnectionUri', () => {
  it('reads every part and decodes the password', () => {
    expect(parseConnectionUri(' postgresql://bob:p%40ss@localhost:5433/shop ')).toEqual({
      host: 'localhost', port: '5433', database: 'shop', username: 'bob', password: 'p@ss',
    })
  })

  it('rejects other kinds of address', () => {
    expect(() => parseConnectionUri('https://example.com')).toThrow()
    expect(() => parseConnectionUri('not an address')).toThrow()
  })
})

describe('tokenize', () => {
  it('never changes the SQL text', () => {
    for (const sql of ["SELECT 'it''s', COUNT(*) FROM t", "select 'unfinished", '']) {
      expect(tokenize(sql).map((part) => part.text).join('')).toBe(sql)
    }
  })

  it('does not colour words inside a string as keywords', () => {
    expect(tokenize("'from here'")).toHaveLength(1)
  })
})

describe('charts', () => {
  const chart = (columns, rows) => {
    const info = analyse({ columns, rows })
    return info && { info, types: chartTypes(info, info.measures[0], columns) }
  }

  it('offers a pie only for a few additive parts', () => {
    expect(chart(['region', 'total_sales'], [['North', 5], ['South', 7]]).types).toEqual(['bar', 'pie'])
    expect(chart(['region', 'average_price'], [['North', 5], ['South', 7]]).types).toEqual(['bar'])
  })

  it('puts months in order and draws a line', () => {
    const { info, types } = chart(['month', 'total_sales'], [['2026-02-01', 2], ['2026-01-01', 1]])
    expect(types[0]).toBe('line')
    expect(info.data.map((d) => d.label)).toEqual(['Jan 2026', 'Feb 2026'])
  })

  it('draws nothing when a chart would mislead', () => {
    expect(chart(['region', 'total'], [['North', 1]])).toBeNull()
    expect(chart(['region', 'total'], [['North', 1], ['North', 2]])).toBeNull()
  })
})
