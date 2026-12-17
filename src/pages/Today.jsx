import React, { useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { Card, PageHead, Empty, AddButton, Ring } from '../components/ui.jsx'
import { TaskRow, HabitRow, useTasks } from '../components/items.jsx'
import { today, addDays, fmt, pad } from '../lib/dates.js'
import { pct, scheduled } from '../lib/stats.js'

const PARTS = [['Morning', '05:00', '12:00'], ['Afternoon', '12:00', '17:00'], ['Evening', '17:00', '21:00'], ['Night', '21:00', '29:00']]
const partOf = s => !s ? 'Anytime' : PARTS.find(p => s >= p[1] && s < p[2])?.[0] || 'Night'
const Q = [['well', 'What went well today?'], ['improve', 'What could I improve?'], ['grateful', 'What am I grateful for?'], ['energy', 'How was my energy today?']]

export default function Today() {
  const { data, set, day } = useStore()
  const tasks = useTasks()
  const [date, setDate] = useState(today())
  const show = v => v.date && setDate(v.date) // follow a new task to its day
  const list = data.tasks.filter(x => x.date === date).sort((a, b) => (a.start || '99').localeCompare(b.start || '99'))
  const done = list.filter(x => x.done).length
  const ref = data.reflections[date] || {}
  const due = data.habits.filter(h => scheduled(h, date))
  const hours = Array.from({ length: 19 }, (_, i) => i + 5)
  return (
    <>
      <PageHead title={date === today() ? 'Today' : fmt(date, { weekday: 'long' })} sub={fmt(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}>
        <button className="btn" onClick={() => setDate(addDays(date, -1))} aria-label="Previous day">←</button>
        <input type="date" className="field !w-auto" value={date} onChange={e => e.target.value && setDate(e.target.value)} aria-label="Choose day" />
        <button className="btn" onClick={() => setDate(addDays(date, 1))} aria-label="Next day">→</button>
        <AddButton onClick={() => tasks.edit({ date }, show)}>Task</AddButton>
      </PageHead>
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 min-w-0">
          <Card title="Completion"><div className="flex items-center gap-4"><Ring value={pct(done, list.length)} /><p className="text-muted">{list.length ? `${done} of ${list.length} tasks done` : 'Add a task to start tracking.'}</p></div></Card>
          {['Morning', 'Afternoon', 'Evening', 'Night', 'Anytime'].map(p => {
            const items = list.filter(x => partOf(x.start) === p)
            if (p === 'Anytime' && !items.length) return null
            const def = PARTS.find(x => x[0] === p)?.[1] || ''
            return <Card key={p} title={p} action={<AddButton primary={false} onClick={() => tasks.edit({ date, start: def }, show)}>Add</AddButton>}>
              {items.length ? <ul>{items.map(x => <TaskRow key={x.id} task={x} />)}</ul> : <p className="text-muted text-[13px]">Open space.</p>}
            </Card>
          })}
        </div>
        <Card title="Hourly timeline" className="self-start">
          {hours.map(h => {
            const here = list.filter(x => x.start && Number(x.start.slice(0, 2)) === h)
            const ev = data.events.filter(e => e.date === date && e.time && Number(e.time.slice(0, 2)) === h)
            return <div key={h} className="flex gap-3 border-t min-h-[38px]" style={{ borderColor: 'var(--line)' }}>
              <span className="text-muted text-[12px] w-11 pt-2 num">{pad(h)}:00</span>
              <div className="flex-1 min-w-0 py-1 space-y-1">
                {here.map(x => <button key={x.id} onClick={() => tasks.edit(x)} className="block w-full text-left rounded-xl px-3 py-1.5 text-white" style={{ background: 'linear-gradient(120deg,var(--deep),var(--accent))', opacity: x.done ? .5 : 1 }}>{x.title} <span className="text-[11px] opacity-80">{x.start}{x.end && '–' + x.end}</span></button>)}
                {ev.map(e => <div key={e.id} className="rounded-xl px-3 py-1.5" style={{ background: 'var(--soft)' }}>{e.title}</div>)}
                {!here.length && !ev.length && <button className="w-full h-7 rounded-lg text-left text-[12px] text-muted opacity-0 hover:opacity-100 focus:opacity-100 px-2" onClick={() => tasks.edit({ date, start: pad(h) + ':00' }, show)}>+ add at {pad(h)}:00</button>}
              </div>
            </div>
          })}
        </Card>
        <div className="space-y-4 min-w-0">
          <Card title="Habits">{due.length ? <ul>{due.map(h => <HabitRow key={h.id} habit={h} date={date} />)}</ul> : <Empty>No habits on this day.</Empty>}</Card>
          <Card title="Daily reflection">
            {Q.map(([k, q]) => <label key={k} className="block mb-3"><span className="font-display italic">{q}</span>
              <textarea className="field mt-1" rows="2" value={ref[k] || ''} onChange={e => set(d => ({ reflections: { ...d.reflections, [date]: { ...d.reflections[date], [k]: e.target.value } } }))} /></label>)}
            <label className="block"><span className="label">Energy score: {data.wellness[date]?.energy ?? 'not set'}</span>
              <input type="range" min="0" max="100" step="5" className="w-full" style={{ accentColor: 'var(--accent)' }} value={data.wellness[date]?.energy ?? 50} onChange={e => day(date, { energy: Number(e.target.value) })} /></label>
            <p className="text-muted text-[12px]">Saved as you type.</p>
          </Card>
        </div>
      </div>
    </>
  )
}
