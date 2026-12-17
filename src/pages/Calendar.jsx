import React, { useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { Card, PageHead, Empty, AddButton, Tabs, Actions } from '../components/ui.jsx'
import { useEvents, useTasks } from '../components/items.jsx'
import { today, parse, addDays, weekDays, weekStart, monthDays, iso, MONTHS, DOW, fmt, pad } from '../lib/dates.js'

export const COLORS = { Personal: '#b5618c', Academic: '#6b6fb8', Birthday: '#d9774f', Deadline: '#c2355f', Holiday: '#3f8a75', Milestone: '#a8842c' }
// Fixed-date Indian and international days. Lunar festivals move, so add those yourself.
export const HOLIDAYS = [['01-01', "New Year's Day"], ['01-26', 'Republic Day'], ['04-14', 'Ambedkar Jayanti'], ['05-01', 'Labour Day'], ['08-15', 'Independence Day'], ['10-02', 'Gandhi Jayanti'], ['12-25', 'Christmas Day']]
export function eventsOn(data, date) {
  const mine = data.events.filter(e => e.date === date || (e.repeat === 'yearly' && e.date.slice(4) === date.slice(4) && date >= e.date))
  const hol = HOLIDAYS.filter(h => date.slice(5) === h[0]).map(h => ({ id: 'h' + h[0], title: h[1], type: 'Holiday', builtin: true }))
  return [...hol, ...mine].sort((a, b) => (a.time || '').localeCompare(b.time || ''))
}
export function upcoming(data, from, days = 120) {
  const out = []
  for (let i = 0; i <= days; i++) { const d = addDays(from, i); eventsOn(data, d).forEach(e => out.push({ ...e, on: d })) }
  return out
}

function Month({ year, month, sel, pick, data, mini }) {
  const key = `${year}-${pad(month + 1)}`, days = monthDays(key), lead = (parse(days[0]).getDay() + 6) % 7
  return (
    <div className="grid grid-cols-7 gap-1 min-w-0">
      {DOW.map(d => <div key={d} className="label text-center !tracking-normal">{mini ? d[0] : d}</div>)}
      {Array.from({ length: lead }, (_, i) => <span key={i} />)}
      {days.map(d => {
        const ev = eventsOn(data, d), we = [0, 6].includes(parse(d).getDay()), now = d === today()
        return <button key={d} onClick={() => pick(d)} aria-label={`${fmt(d, { day: 'numeric', month: 'long' })}${ev.length ? ', ' + ev.map(e => e.title).join(', ') : ''}`} aria-pressed={d === sel}
          className={`rounded-xl text-left min-w-0 ${mini ? 'aspect-square grid place-items-center text-[11px]' : 'min-h-[52px] sm:min-h-[88px] p-1.5 flex flex-col gap-0.5'}`}
          style={{ background: now ? 'linear-gradient(135deg,var(--deep),var(--accent))' : mini && ev.length ? `color-mix(in srgb,${COLORS[ev[0].type]} 30%,transparent)` : we ? 'color-mix(in srgb,var(--soft) 55%,transparent)' : 'var(--field)', color: now ? '#fff' : 'var(--ink)', boxShadow: d === sel ? '0 0 0 2px var(--accent)' : 'none' }}>
          <span className="num font-semibold">{parse(d).getDate()}</span>
          {!mini && <><span className="sm:hidden flex gap-0.5">{ev.slice(0, 3).map(e => <i key={e.id} className="w-1.5 h-1.5 rounded-full" style={{ background: COLORS[e.type] }} />)}</span>
            {ev.slice(0, 3).map(e => <span key={e.id} className="hidden sm:block truncate text-[11px] rounded-md px-1 text-white" style={{ background: COLORS[e.type] }}>{e.title}</span>)}
            {ev.length > 3 && <span className="hidden sm:block text-[10px]">+{ev.length - 3} more</span>}</>}
        </button>
      })}
    </div>
  )
}

function DayList({ date, onSaved }) {
  const { data } = useStore()
  const events = useEvents(), tasks = useTasks()
  const ev = eventsOn(data, date), tk = data.tasks.filter(t => t.date === date || t.deadline === date)
  return (
    <>
      {!ev.length && !tk.length && <Empty action="Add event" onAction={() => events.edit({ date }, onSaved)}>Nothing on this day.</Empty>}
      <ul>
        {ev.map(e => <li key={e.id} className="flex items-start gap-3 py-2 border-t" style={{ borderColor: 'var(--line)' }}>
          <i className="w-2.5 h-2.5 mt-1.5 rounded-full flex-none" style={{ background: COLORS[e.type] }} />
          <div className="flex-1 min-w-0"><b>{e.title}</b><div className="text-muted text-[12px]">{e.type}{e.time && ' · ' + e.time}{e.repeat === 'yearly' && ' · every year'}</div>{e.notes && <div className="text-[13px]">{e.notes}</div>}</div>
          {!e.builtin && <Actions label={e.title} onEdit={() => events.edit(e)} onDelete={() => events.del(e)} />}
        </li>)}
        {tk.map(t => <li key={t.id} className="flex gap-3 py-2 border-t items-center" style={{ borderColor: 'var(--line)' }}><span className="label">{t.deadline === date ? 'Due' : 'Task'}</span><span className={`flex-1 ${t.done ? 'line-through opacity-60' : ''}`}>{t.title}</span><Actions label={t.title} onEdit={() => tasks.edit(t)} /></li>)}
      </ul>
    </>
  )
}

export default function Calendar() {
  const { data } = useStore()
  const events = useEvents()
  const [view, setView] = useState('Month')
  const [sel, setSel] = useState(today())
  const month = parse(sel).getMonth(), year = parse(sel).getFullYear()
  const saved = e => setSel(e.date) // jump to the day of a new event so it is visible
  const step = n => {
    if (view === 'Year') setSel(`${year + n}-01-01`)
    else if (view === 'Month') setSel(iso(new Date(year, month + n, 1)))
    else setSel(addDays(sel, n * (view === 'Week' ? 7 : 1)))
  }
  const title = view === 'Year' ? String(year) : view === 'Month' ? `${MONTHS[month]} ${year}` : view === 'Week' ? `Week of ${fmt(weekStart(sel), { day: 'numeric', month: 'long' })}` : fmt(sel, { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <>
      <PageHead title="Calendar" sub="Plan any day, this year and beyond">
        <AddButton onClick={() => events.edit({ date: sel }, saved)}>Event</AddButton>
      </PageHead>
      <Tabs items={['Year', 'Month', 'Week', 'Day']} value={view} onChange={setView} />
      <div className="flex items-center gap-2 mb-3">
        <button className="btn" onClick={() => step(-1)} aria-label="Previous">←</button><button className="btn" onClick={() => step(1)} aria-label="Next">→</button>
        <button className="btn" onClick={() => setSel(today())}>Today</button>
        <h2 className="text-2xl">{title}</h2>
      </div>
      {view === 'Year' && <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">{MONTHS.map((m, i) => <Card key={m} title={m}><Month mini year={year} month={i} sel={sel} data={data} pick={d => { setSel(d); setView('Day') }} /></Card>)}</div>}
      {view === 'Month' && <div className="grid gap-4 2xl:grid-cols-[1fr_340px]"><Card><Month year={year} month={month} sel={sel} data={data} pick={setSel} /></Card><Card title={fmt(sel, { day: 'numeric', month: 'long' })} className="self-start"><DayList date={sel} onSaved={saved} /></Card></div>}
      {view === 'Week' && <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">{weekDays(sel).map(d => <Card key={d} title={fmt(d, { weekday: 'short', day: 'numeric', month: 'short' })}><DayList date={d} onSaved={saved} /></Card>)}</div>}
      {view === 'Day' && <Card><DayList date={sel} onSaved={saved} /></Card>}
      <div className="flex flex-wrap gap-3 mt-4 text-[12px] text-muted">{Object.entries(COLORS).map(([k, c]) => <span key={k} className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />{k}</span>)}<span>Shaded days are weekends.</span></div>
    </>
  )
}
