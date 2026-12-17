import React, { useState } from 'react'
import { Droplet, Minus, Plus } from 'lucide-react'
import { useStore, uid } from '../lib/store.jsx'
import { Card, PageHead, Tabs, Tick, Actions, Empty, useUI } from '../components/ui.jsx'
import ListCard from '../components/list.jsx'
import { Bars, Waves } from '../components/charts.jsx'
import { today, weekDays, addDays, DOW, fmt, monthDays } from '../lib/dates.js'
import { avg, sum } from '../lib/stats.js'

export const MOODS = ['Radiant', 'Happy', 'Calm', 'Tired', 'Anxious', 'Low']
const TYPES = ['Strength', 'Cardio', 'Run', 'Yoga', 'Walk', 'Dance', 'Sport', 'Other']
export default function Wellness() {
  const { data, set, day, update } = useStore()
  const { confirm } = useUI()
  const [date, setDate] = useState(today())
  const [range, setRange] = useState('Week'), [metric, setMetric] = useState('Water'), [item, setItem] = useState('')
  const w = data.wellness[date] || {}
  const days = range === 'Week' ? weekDays(date) : monthDays(date.slice(0, 7))
  const M = { Water: ['water', ' glasses'], Steps: ['steps', ''], Sleep: ['sleep', ' h'], Energy: ['energy', '%'], Meditation: ['meditation', ' min'] }
  const [key, unit] = M[metric]
  const chart = days.map((d, i) => ({ name: range === 'Week' ? DOW[i] : String(i + 1), value: data.wellness[d]?.[key] ?? (metric === 'Energy' ? null : 0) }))
  const vals = days.map(d => data.wellness[d]?.[key]).filter(v => v > 0)
  const num = (k, label, max, step = 1) => <label className="block"><span className="label">{label}</span><input type="number" min="0" max={max} step={step} className="field" value={w[k] ?? ''} onChange={e => day(date, { [k]: e.target.value === '' ? undefined : Math.min(max, Math.max(0, Number(e.target.value))) })} /></label>
  const workouts = data.workouts.filter(x => days.includes(x.date))
  const plan = data.routine.filter(r => r.day === new Date(date + 'T00:00').getDay())
  return (
    <>
      <PageHead title="Fitness & Wellness" sub={fmt(date, { weekday: 'long', day: 'numeric', month: 'long' })}>
        <button className="btn" onClick={() => setDate(addDays(date, -1))} aria-label="Previous day">←</button>
        <input type="date" className="field !w-auto" value={date} onChange={e => e.target.value && setDate(e.target.value)} aria-label="Choose day" />
        <button className="btn" onClick={() => setDate(addDays(date, 1))} aria-label="Next day">→</button>
      </PageHead>
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3 items-start">
        <Card title="Water">
          <div className="flex flex-wrap gap-1.5">{Array.from({ length: 10 }, (_, i) => <button key={i} onClick={() => day(date, { water: w.water === i + 1 ? i : i + 1 })} aria-label={`${i + 1} glasses`} aria-pressed={i < (w.water || 0)} className="w-10 h-11 rounded-xl grid place-items-center" style={{ background: i < (w.water || 0) ? 'linear-gradient(160deg,var(--accent),var(--deep))' : 'var(--field)', color: i < (w.water || 0) ? '#fff' : 'var(--muted)' }}><Droplet size={17} /></button>)}</div>
          <div className="flex items-center gap-3 mt-3"><button className="icon-btn" onClick={() => day(date, { water: Math.max(0, (w.water || 0) - 1) })} aria-label="One less glass"><Minus size={16} /></button><b className="font-display text-2xl num">{w.water || 0} glasses</b><button className="icon-btn" onClick={() => day(date, { water: (w.water || 0) + 1 })} aria-label="One more glass"><Plus size={16} /></button></div>
        </Card>
        <Card title="Body and rest"><div className="grid grid-cols-3 gap-2">{num('steps', 'Steps', 100000)}{num('sleep', 'Sleep (h)', 24, .5)}{num('meditation', 'Meditate (min)', 600)}</div>
          <p className="label mt-3">Energy: {w.energy != null ? w.energy + '%' : 'not set'}</p><input type="range" min="0" max="100" step="5" className="w-full" style={{ accentColor: 'var(--accent)' }} value={w.energy ?? 50} onChange={e => day(date, { energy: Number(e.target.value) })} aria-label="Energy" />
        </Card>
        <Card title="Mood and skin">
          <div className="flex flex-wrap gap-1.5">{MOODS.map(m => <button key={m} className="chip" aria-pressed={w.mood === m} onClick={() => day(date, { mood: w.mood === m ? '' : m })}>{m}</button>)}</div>
          <p className="label mt-4 mb-1">Skincare</p>
          {['Morning', 'Evening'].map(s => <div key={s} className="flex gap-2 items-center py-1"><Tick on={w.skin?.[s]} label={`${s} skincare`} onClick={() => day(date, c => ({ skin: { ...c.skin, [s]: !c.skin?.[s] } }))} />{s} routine</div>)}
        </Card>
        <Card title="Self-care checklist">
          {data.selfItems.map(s => <div key={s} className="flex gap-2 items-center py-1"><Tick on={w.care?.[s]} label={s} onClick={() => day(date, c => ({ care: { ...c.care, [s]: !c.care?.[s] } }))} /><span className="flex-1">{s}</span><Actions label={s} onDelete={() => confirm('Remove this item?', `“${s}” leaves your checklist.`, () => set(d => ({ selfItems: d.selfItems.filter(x => x !== s) })), 'Remove')} /></div>)}
          <form className="flex gap-2 mt-2" onSubmit={e => { e.preventDefault(); const v = item.trim(); if (v && !data.selfItems.includes(v)) set({ selfItems: [...data.selfItems, v] }); setItem('') }}><input className="field" value={item} onChange={e => setItem(e.target.value)} placeholder="Add a ritual" aria-label="Add self-care item" /><button className="btn">Add</button></form>
        </Card>
        <ListCard title="Workouts" k="workouts" noun="workout" addLabel="Log" empty="No workouts logged yet." sort={(a, b) => b.date.localeCompare(a.date)} initial={{ date }}
          fields={[{ name: 'type', label: 'Type', type: 'select', options: TYPES, half: true }, { name: 'date', label: 'Date', type: 'date', required: true, half: true }, { name: 'minutes', label: 'Minutes', type: 'number', min: 1, default: 30, required: true }, { name: 'note', label: 'Note' }]}
          render={x => <><b>{x.type}</b><div className="text-muted text-[12px]">{fmt(x.date)} · {x.minutes} min{x.note && ' · ' + x.note}</div></>} />
        <ListCard title="Exercise schedule" k="routine" noun="scheduled workout" empty="Plan which days you move." sort={(a, b) => ((a.day + 6) % 7) - ((b.day + 6) % 7)}
          fields={[{ name: 'type', label: 'Type', type: 'select', options: TYPES }, { name: 'day', label: 'Day', type: 'select', numeric: true, default: 1, options: DOW.map((d, i) => [(i + 1) % 7, d]), half: true }, { name: 'time', label: 'Time', type: 'time', half: true }]}
          render={x => <><b>{DOW[(x.day + 6) % 7]}</b> · {x.type} <span className="text-muted">{x.time}</span></>}>
          {plan.map(p => { const done = data.workouts.find(x => x.date === date && x.plan === p.id); return <div key={p.id} className="flex items-center gap-2 mb-2"><Tick on={!!done} label={`Done ${p.type}`} onClick={() => set(d => ({ workouts: done ? d.workouts.filter(x => x.id !== done.id) : [...d.workouts, { id: uid(), date, type: p.type, minutes: 30, plan: p.id, note: 'From schedule' }] }))} /><span className="font-semibold">{p.type} planned for this day</span></div> })}
        </ListCard>
        <Card title="Progress" className="md:col-span-2 2xl:col-span-3">
          <Tabs items={['Week', 'Month']} value={range} onChange={setRange} /><Tabs items={Object.keys(M)} value={metric} onChange={setMetric} />
          {metric === 'Energy' ? <Waves data={chart} max={100} name={metric} height={220} /> : <Bars data={chart} unit={unit} name={metric} height={220} />}
          <p className="text-muted mt-2">{vals.length ? `Average ${avg(vals)}${unit} across ${vals.length} logged day${vals.length > 1 ? 's' : ''}. ` : 'Nothing logged in this period. '}{workouts.length} workouts, {sum(workouts, x => x.minutes)} minutes.</p>
          <p className="label mt-3 mb-1">Mood this period</p>
          {days.some(d => data.wellness[d]?.mood) ? <div className="flex flex-wrap gap-2">{days.filter(d => data.wellness[d]?.mood).map(d => <span key={d} className="chip !cursor-default">{fmt(d)} · {data.wellness[d].mood}</span>)}</div> : <p className="text-muted">No moods logged.</p>}
        </Card>
      </div>
    </>
  )
}
