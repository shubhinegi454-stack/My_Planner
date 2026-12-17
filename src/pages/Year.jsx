import React, { useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { Card, PageHead, Tabs, Bar, AddButton, Empty, Actions } from '../components/ui.jsx'
import { useEvents, useGoals } from '../components/items.jsx'
import { MONTHS, pad, fmt, year2027Progress } from '../lib/dates.js'
import { goalProgress, monthScores } from '../lib/stats.js'
import { eventsOn, COLORS } from './Calendar.jsx'

export default function Year() {
  const { data, set } = useStore()
  const events = useEvents(), goals = useGoals()
  const [q, setQ] = useState('Q1')
  const yp = year2027Progress()
  const important = []
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= new Date(2027, m, 0).getDate(); d++) { const s = `2027-${pad(m)}-${pad(d)}`; eventsOn(data, s).forEach(e => important.push({ ...e, on: s })) }
  const milestones = important.filter(e => e.type === 'Milestone')
  const boardMs = data.vision.filter(v => v.type === 'milestone')
  const achievements = [
    ...data.goals.filter(g => g.done).map(g => ({ key: g.id, text: g.title, sub: 'Goal completed' + (g.doneAt ? ' · ' + fmt(g.doneAt) : '') })),
    ...data.goals.flatMap(g => (g.milestones || []).filter(m => m.done).map(m => ({ key: m.id, text: m.text, sub: 'Step in ' + g.title }))),
    ...boardMs.filter(v => v.done).map(v => ({ key: v.id, text: v.text, sub: 'Vision milestone' })),
    ...data.books.filter(b => b.finished).map(b => ({ key: b.id, text: b.title, sub: 'Book finished' })),
  ]
  const review = data.quarterly[q] || {}
  const setReview = (k, v) => set(d => ({ quarterly: { ...d.quarterly, [q]: { ...d.quarterly[q], [k]: v } } }))
  const row = (e, on) => <li key={e.id + on} className="flex gap-2 items-center py-1.5 border-t" style={{ borderColor: 'var(--line)' }}><i className="w-2 h-2 rounded-full flex-none" style={{ background: COLORS[e.type] }} /><b className="w-14 num">{fmt(on)}</b><span className="flex-1 min-w-0">{e.title}</span>{!e.builtin && <Actions label={e.title} onEdit={() => events.edit(e)} onDelete={() => events.del(e)} />}</li>
  return (
    <>
      <PageHead title="2027 at a glance" sub="You are your greatest project.">
        <AddButton onClick={() => events.edit({ date: '2027-01-01', type: 'Milestone' })}>Milestone</AddButton>
        <AddButton primary={false} onClick={() => goals.edit({ scope: 'Yearly' })}>Yearly goal</AddButton>
      </PageHead>
      <Card className="mb-4"><div className="flex flex-wrap justify-between gap-2 mb-2"><h2 className="text-3xl">{yp.untilStart ? `${yp.untilStart} days until 2027` : `${yp.left} days left`}</h2><span className="text-muted self-end">{yp.pct.toFixed(1)}% of the year has passed</span></div>
        <Bar value={yp.pct} /><div className="grid grid-cols-12 mt-1 label !tracking-normal text-center">{MONTHS.map(m => <span key={m}>{m[0]}</span>)}</div></Card>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-4">
        {MONTHS.map((m, i) => { const key = `2027-${pad(i + 1)}`, ev = important.filter(e => e.on.startsWith(key)), s = monthScores(data, key); return (
          <Card key={m} title={m} action={s.done ? <span className="text-muted text-[12px]">{s.done} done</span> : null}>
            <ul className="mb-2 max-h-32 overflow-y-auto scroll-thin">{ev.length ? ev.map(e => row(e, e.on)) : <li className="text-muted text-[13px]">No important dates.</li>}</ul>
            <textarea className="field text-[13px]" rows="2" placeholder={`Reflect on ${m}`} aria-label={`${m} reflection`} value={data.monthly[key] || ''} onChange={e => set(d => ({ monthly: { ...d.monthly, [key]: e.target.value } }))} />
          </Card>) })}
      </div>
      <div className="grid gap-4 lg:grid-cols-2 items-start">
        <Card title="Yearly goals">{data.goals.some(g => g.scope === 'Yearly') ? <ul className="space-y-3">{data.goals.filter(g => g.scope === 'Yearly').map(g => <li key={g.id}><div className="flex justify-between gap-2"><span className="font-semibold">{g.title}</span><b className="num">{goalProgress(g)}%</b></div><Bar value={goalProgress(g)} /></li>)}</ul> : <Empty action="Add yearly goal" onAction={() => goals.edit({ scope: 'Yearly' })}>No yearly goals yet.</Empty>}</Card>
        <Card title="Quarterly review"><Tabs items={['Q1', 'Q2', 'Q3', 'Q4']} value={q} onChange={setQ} />
          {[['wins', 'Wins'], ['lessons', 'Lessons'], ['next', 'Focus for next quarter']].map(([k, l]) => <label key={k} className="block mb-2"><span className="label">{l}</span><textarea className="field" rows="2" value={review[k] || ''} onChange={e => setReview(k, e.target.value)} /></label>)}
          <p className="text-muted text-[12px]">Saved as you type.</p></Card>
        <Card title="Major milestones">{milestones.length || boardMs.length ? <ul>{milestones.map(e => row(e, e.on))}{boardMs.map(v => <li key={v.id} className="py-1.5 border-t" style={{ borderColor: 'var(--line)' }}>{v.done ? '✓ ' : '○ '}{v.text} <span className="text-muted text-[12px]">· vision board</span></li>)}</ul> : <Empty>Add a milestone to mark the moments that matter.</Empty>}</Card>
        <Card title="2027 achievements">{achievements.length ? <ul className="max-h-80 overflow-y-auto">{achievements.map(a => <li key={a.key} className="py-1.5 border-t" style={{ borderColor: 'var(--line)' }}><b>{a.text}</b><div className="text-muted text-[12px]">{a.sub}</div></li>)}</ul> : <Empty>Completed goals, steps and books collect here.</Empty>}</Card>
      </div>
    </>
  )
}
