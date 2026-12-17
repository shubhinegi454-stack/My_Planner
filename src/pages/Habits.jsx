import React, { useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { Card, PageHead, Empty, AddButton, Ring } from '../components/ui.jsx'
import { Bars, Heatmap } from '../components/charts.jsx'
import { HabitRow, useHabits } from '../components/items.jsx'
import { today, addDays, weekDays, weekStart, DOW, fmt, monthDays, MONTHS, parse, pad } from '../lib/dates.js'
import { habitsRate, habitRate, streak, pct, scheduled } from '../lib/stats.js'

export default function Habits() {
  const { data, update } = useStore()
  const edit = useHabits()
  const t = today()
  const [pickedId, setPicked] = useState('')
  const [month, setMonth] = useState(t.slice(0, 7))
  const habits = data.habits
  const picked = habits.find(h => h.id === pickedId) || habits[0]
  const week = weekDays(t), thisMonth = monthDays(t.slice(0, 7))
  const heat = Array.from({ length: 26 * 7 }, (_, i) => addDays(weekStart(t), i - 25 * 7)).filter(d => d <= t)
  const ratio = d => pct(habits.filter(h => h.log?.[d]).length, habits.length)
  const shift = n => { const d = parse(month + '-01'); d.setMonth(d.getMonth() + n); setMonth(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`) }
  const missed = habits.map(h => ({ h, n: habitRate(h, Array.from({ length: 30 }, (_, i) => addDays(t, -i))).missed })).filter(x => x.n)
  return (
    <>
      <PageHead title="Habits" sub="Small things, repeated"><AddButton onClick={() => edit.edit()}>New habit</AddButton></PageHead>
      {!habits.length ? <Card><Empty action="Create a habit" onAction={() => edit.edit()}>No habits yet.</Empty></Card> :
        <div className="grid gap-4 xl:grid-cols-2">
          <Card title="Today"><ul>{habits.map(h => <HabitRow key={h.id} habit={h} manage />)}</ul></Card>
          <Card title="Completion">
            <div className="flex flex-wrap justify-around gap-3 mb-4">
              <Ring value={pct(habits.filter(h => scheduled(h, t) && h.log?.[t]).length, habits.filter(h => scheduled(h, t)).length)} label="today" />
              <Ring value={habitsRate(habits, week)} label="this week" />
              <Ring value={habitsRate(habits, thisMonth)} label="this month" />
              <div className="text-center self-center"><div className="font-display text-4xl num">{Math.max(0, ...habits.map(streak))}</div><div className="text-muted text-[12px]">best current streak</div></div>
            </div>
            <Bars data={week.map((d, i) => ({ name: DOW[i], value: d <= t ? ratio(d) : 0 }))} max={100} name="Habits done" />
          </Card>
          <Card title="Last 26 weeks">
            <Heatmap days={heat} level={ratio} title={d => `${fmt(d)}: ${ratio(d)}%`} />
            <p className="text-muted text-[12px] mt-2">Darker squares mean more habits done that day.</p>
            <h3 className="text-lg mt-4 mb-1">Missed in the last 30 days</h3>
            {missed.length ? <ul>{missed.map(({ h, n }) => <li key={h.id} className="flex justify-between py-1"><span>{h.name}</span><b className="num">{n}</b></li>)}</ul> : <p className="text-muted">Nothing missed.</p>}
          </Card>
          <Card title="Habit calendar">
            <select className="field mb-3" value={picked.id} onChange={e => setPicked(e.target.value)} aria-label="Habit">{habits.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}</select>
            <div className="flex items-center justify-between mb-2"><button className="btn" onClick={() => shift(-1)} aria-label="Previous month">←</button><b>{MONTHS[Number(month.slice(5)) - 1]} {month.slice(0, 4)}</b><button className="btn" onClick={() => shift(1)} aria-label="Next month">→</button></div>
            <div className="grid grid-cols-7 gap-1">
              {DOW.map(d => <span key={d} className="label text-center !tracking-normal">{d[0]}</span>)}
              {Array.from({ length: (parse(month + '-01').getDay() + 6) % 7 }, (_, i) => <span key={i} />)}
              {monthDays(month).map(d => { const on = picked.log?.[d], miss = !on && d < t && d >= picked.created && picked.freq !== 'weekly' && scheduled(picked, d)
                return <button key={d} disabled={d > t} onClick={() => update('habits', picked.id, h => ({ log: { ...h.log, [d]: !on } }))} aria-pressed={!!on} aria-label={`${fmt(d)}${on ? ', done' : miss ? ', missed' : ''}`}
                  className="h-9 rounded-xl num disabled:opacity-35" style={{ background: on ? 'linear-gradient(135deg,var(--deep),var(--accent))' : 'var(--field)', color: on ? '#fff' : 'var(--ink)', border: miss ? '1.5px dashed var(--accent)' : '1.5px solid transparent' }}>{parse(d).getDate()}</button> })}
            </div>
            <p className="text-muted text-[12px] mt-2">Tap a past day to fill it in. Dashed days were missed.</p>
          </Card>
        </div>}
    </>
  )
}
