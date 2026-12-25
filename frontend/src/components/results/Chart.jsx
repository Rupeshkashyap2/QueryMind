import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import useIsDark from '../../hooks/useIsDark'
import { formatNumber } from '../../utils/chartData'

// Colour-blind-checked palette, with separate steps for dark mode.
const LIGHT = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17']
const DARK = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23']
const short = new Intl.NumberFormat('en-IN', { notation: 'compact' })
const clip = (text) => (text.length > 22 ? `${text.slice(0, 21)}…` : text)

export default function Chart({ type, data, name }) {
  const dark = useIsDark()
  const colors = dark ? DARK : LIGHT
  const axis = { stroke: dark ? '#64748b' : '#94a3b8', tick: { fontSize: 12, fill: dark ? '#94a3b8' : '#64748b' }, tickLine: false }
  const grid = dark ? '#1e293b' : '#e2e8f0'
  // Counts such as "3 orders" should not get ticks like 0.75.
  const decimals = !data.every((d) => Number.isInteger(d.value))
  const tooltip = (
    <Tooltip
      formatter={(value) => [formatNumber(value), name]}
      cursor={{ fill: dark ? '#1e293b' : '#f1f5f9' }}
      contentStyle={{ background: dark ? '#111114' : '#ffffff', border: `1px solid ${grid}`, borderRadius: 12 }}
      itemStyle={{ color: dark ? '#e2e8f0' : '#0f172a' }}
      labelStyle={{ color: dark ? '#e2e8f0' : '#0f172a' }}
    />
  )

  // Long category names read better on horizontal bars.
  const sideways = type === 'bar' && data.some((d) => d.label.length > 9)
  const height = sideways ? Math.max(280, data.length * 36 + 40) : 320

  let chart
  if (type === 'pie') {
    const total = data.reduce((sum, d) => sum + d.value, 0)
    chart = (
      <PieChart>
        <Pie data={data} isAnimationActive={false} dataKey="value" nameKey="label" innerRadius="55%" outerRadius="85%" stroke={dark ? '#111114' : '#ffffff'} strokeWidth={2}>
          {data.map((d, i) => <Cell key={d.label} fill={colors[i]} />)}
        </Pie>
        <Tooltip formatter={(value, label) => [formatNumber(value), label]} />
        <Legend formatter={(label) => {
          const item = data.find((d) => d.label === label)
          return <span className="text-zinc-700 dark:text-zinc-300">{label}: {((item.value / total) * 100).toFixed(1)}%</span>
        }} />
      </PieChart>
    )
  } else if (type === 'bar') {
    chart = (
      <BarChart data={data} layout={sideways ? 'vertical' : 'horizontal'} margin={{ left: 8, right: 16 }}>
        <CartesianGrid stroke={grid} vertical={sideways} horizontal={!sideways} />
        {sideways ? <XAxis type="number" allowDecimals={decimals} tickFormatter={short.format} {...axis} /> : <XAxis dataKey="label" {...axis} />}
        {sideways ? <YAxis type="category" dataKey="label" width={180} interval={0} tickFormatter={clip} {...axis} /> : <YAxis allowDecimals={decimals} tickFormatter={short.format} {...axis} />}
        {tooltip}
        <Bar dataKey="value" fill={colors[0]} radius={sideways ? [0, 4, 4, 0] : [4, 4, 0, 0]} maxBarSize={48} />
      </BarChart>
    )
  } else {
    const Wrapper = type === 'area' ? AreaChart : LineChart
    chart = (
      <Wrapper data={data} margin={{ left: 8, right: 16, top: 8 }}>
        <CartesianGrid stroke={grid} vertical={false} />
        <XAxis dataKey="label" minTickGap={16} {...axis} />
        <YAxis allowDecimals={decimals} tickFormatter={short.format} {...axis} />
        {tooltip}
        {type === 'area'
          ? <Area dataKey="value" stroke={colors[0]} strokeWidth={2} fill={colors[0]} fillOpacity={0.18} />
          : <Line dataKey="value" stroke={colors[0]} strokeWidth={2} dot={{ r: 4, fill: colors[0] }} />}
      </Wrapper>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      {chart}
    </ResponsiveContainer>
  )
}
