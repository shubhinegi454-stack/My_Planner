import React from 'react'
import { ResponsiveContainer, BarChart, Bar, AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, CartesianGrid } from 'recharts'

export const PALETTE = ['var(--accent)', 'var(--deep)', '#d99a6c', '#8f7cc4', '#5fa391', '#d97b8f', '#7d93c9', '#b9a05a']
const tip = { contentStyle: { background: 'var(--solid)', border: '1px solid var(--line)', borderRadius: 12, color: 'var(--ink)' }, itemStyle: { color: 'var(--ink)' }, labelStyle: { color: 'var(--muted)' }, cursor: { fill: 'var(--field)' } }
const axis = { tickLine: false, axisLine: false, tick: { fill: 'var(--muted)', fontSize: 11 } }

export function Bars({ data, unit = '%', height = 170, max, name = 'Value' }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 6, right: 4, left: -22, bottom: 0 }}>
        <defs><linearGradient id="barfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: 'var(--accent)' }} /><stop offset="1" style={{ stopColor: '#a66ad9' }} /></linearGradient></defs>
        <CartesianGrid stroke="var(--line)" vertical={false} />
        <XAxis dataKey="name" {...axis} /><YAxis {...axis} domain={[0, max || 'auto']} allowDecimals={false} />
        <Tooltip {...tip} formatter={v => [`${v}${unit}`, name]} />
        <Bar dataKey="value" fill="url(#barfill)" radius={[8, 8, 3, 3]} maxBarSize={30} />
      </BarChart>
    </ResponsiveContainer>
  )
}
export function Waves({ data, unit = '%', height = 170, max, name = 'Value' }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
        <defs><linearGradient id="wave" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--accent)" stopOpacity={.6} /><stop offset="1" stopColor="var(--accent)" stopOpacity={0} /></linearGradient></defs>
        <CartesianGrid stroke="var(--line)" vertical={false} />
        <XAxis dataKey="name" {...axis} interval="preserveStartEnd" /><YAxis {...axis} domain={[0, max || 'auto']} />
        <Tooltip {...tip} formatter={v => [`${v}${unit}`, name]} />
        <Area type="monotone" dataKey="value" stroke="var(--accent)" strokeWidth={2.5} fill="url(#wave)" connectNulls dot={{ r: 2.5, fill: 'var(--accent)' }} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
export function Donut({ data, format = v => v, height = 180 }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex-1 min-w-[150px]">
        <ResponsiveContainer width="100%" height={height}>
          <PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="92%" paddingAngle={3} stroke="none">
            {data.map((d, i) => <Cell key={d.name} fill={PALETTE[i % 8]} />)}</Pie><Tooltip {...tip} formatter={v => format(v)} /></PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex-1 min-w-[150px] space-y-1.5">
        {data.map((d, i) => <li key={d.name} className="flex items-center gap-2"><i className="w-2.5 h-2.5 rounded-full flex-none" style={{ background: PALETTE[i % 8] }} /><span className="flex-1">{d.name}</span><b className="num">{format(d.value)}</b></li>)}
      </ul>
    </div>
  )
}
// The six-petal life balance wheel: each petal's radius is that area's percentage.
export function Wheel({ data, size = 340 }) {
  const c = 170, R = 150
  const pt = (r, a) => [c + r * Math.cos(a), c + r * Math.sin(a)]
  const sector = (r, i) => { const a = -Math.PI / 2 + i * Math.PI / 3, b = a + Math.PI / 3; return `M${c},${c} L${pt(r, a)} A${r},${r} 0 0 1 ${pt(r, b)} Z` }
  return (
    <svg viewBox="0 0 340 340" style={{ width: '100%', maxWidth: size }} className="mx-auto block" role="img" aria-label={'Life balance: ' + data.map(d => `${d.area} ${d.tracked ? d.value + '%' : 'not tracked'}`).join(', ')}>
      <circle cx={c} cy={c} r={R + 8} fill="var(--glass)" stroke="var(--line)" style={{ filter: 'drop-shadow(0 0 16px color-mix(in srgb,var(--accent) 45%,transparent))' }} />
      {data.map((d, i) => <path key={d.area} d={sector(d.value ? 30 + (R - 30) * d.value / 100 : 0.1, i)} fill={PALETTE[[0, 4, 2, 3, 6, 5][i]]} opacity=".55" />)}
      {[.33, .66, 1].map(k => <circle key={k} cx={c} cy={c} r={R * k} fill="none" stroke="var(--line)" />)}
      {data.map((d, i) => {
        const a = -Math.PI / 2 + i * Math.PI / 3, [x, y] = pt(R, a), [tx, ty] = pt(R * .68, a + Math.PI / 6)
        return <g key={d.area}><line x1={c} y1={c} x2={x} y2={y} stroke="var(--line)" />
          <text x={tx} y={ty} textAnchor="middle" fill="var(--ink)" style={{ font: '22px var(--font-display)' }}>{d.tracked ? d.value + '%' : '–'}</text>
          <text x={tx} y={ty + 14} textAnchor="middle" fill="var(--ink)" style={{ fontSize: d.area.length > 10 ? 8 : 9.5, fontWeight: 700, letterSpacing: '.08em' }}>{d.area.toUpperCase()}</text></g>
      })}
      <circle cx={c} cy={c} r="5" fill="var(--accent)" />
    </svg>
  )
}
export function Heatmap({ days, level, title }) {
  const lead = (new Date(days[0] + 'T00:00').getDay() + 6) % 7
  return (
    <div className="overflow-x-auto scroll-thin pb-1">
      <div className="grid grid-flow-col gap-[3px] w-max" style={{ gridTemplateRows: 'repeat(7,12px)' }}>
        {Array.from({ length: lead }, (_, i) => <span key={'x' + i} className="w-3" />)}
        {days.map(d => { const v = level(d); return <span key={d} title={title(d)} className="w-3 h-3 rounded-[3px]" style={{ background: v ? `color-mix(in srgb,var(--accent) ${25 + v * .75}%,transparent)` : 'var(--field)', boxShadow: 'inset 0 0 0 1px var(--line)' }} /> })}
      </div>
    </div>
  )
}
