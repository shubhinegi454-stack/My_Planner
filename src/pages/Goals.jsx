import React, { useState } from 'react'
import { useStore, uid } from '../lib/store.jsx'
import { Card, PageHead, Empty, AddButton, Tabs, Actions, Tick, Bar, Ring, Stat, useUI } from '../components/ui.jsx'
import { useGoals } from '../components/items.jsx'
import { today, fmt } from '../lib/dates.js'
import { goalProgress, avg } from '../lib/stats.js'

function Goal({ g }) {
  const { update } = useStore()
  const { toast } = useUI()
  const edit = useGoals()
  const [step, setStep] = useState('')
  const ms = g.milestones || []
  const addStep = e => { e.preventDefault(); if (!step.trim()) return; update('goals', g.id, { milestones: [...ms, { id: uid(), text: step.trim(), done: false }] }); setStep('') }
  const complete = () => { update('goals', g.id, { done: !g.done, doneAt: g.done ? '' : today() }); if (!g.done) toast('Goal achieved. Celebrate it.') }
  return (
    <Card>
      <div className="flex gap-3 items-start">
        <Ring value={goalProgress(g)} size={66} stroke={7} />
        <div className="flex-1 min-w-0"><h3 className={`text-xl break-words ${g.done ? 'line-through opacity-60' : ''}`}>{g.title}</h3>
          <p className="text-muted text-[12px]">{g.scope} · {g.category} · {g.priority} priority{g.due && ` · by ${fmt(g.due, { day: 'numeric', month: 'short', year: 'numeric' })}`}</p></div>
        <Actions label={g.title} onEdit={() => edit.edit(g)} onDelete={() => edit.del(g)} />
      </div>
      {g.desc && <p className="mt-2 text-[13px]">{g.desc}</p>}
      <div className="mt-3"><Bar value={goalProgress(g)} /></div>
      {!ms.length && !g.done && <input type="range" min="0" max="100" step="5" className="w-full mt-2" style={{ accentColor: 'var(--accent)' }} aria-label={`Progress for ${g.title}`} value={g.progress || 0} onChange={e => update('goals', g.id, { progress: Number(e.target.value) })} />}
      <ul className="mt-2">{ms.map(m => <li key={m.id} className="flex items-center gap-2 py-1">
        <Tick size={19} on={m.done} label={m.text} onClick={() => update('goals', g.id, { milestones: ms.map(x => x.id === m.id ? { ...x, done: !x.done } : x) })} />
        <input className={`flex-1 min-w-0 bg-transparent ${m.done ? 'line-through opacity-60' : ''}`} value={m.text} aria-label="Milestone" onChange={e => update('goals', g.id, { milestones: ms.map(x => x.id === m.id ? { ...x, text: e.target.value } : x) })} />
        <Actions label={m.text} onDelete={() => update('goals', g.id, { milestones: ms.filter(x => x.id !== m.id) })} />
      </li>)}</ul>
      <form onSubmit={addStep} className="flex gap-2 mt-2"><input className="field" value={step} onChange={e => setStep(e.target.value)} placeholder="Add a smaller step" aria-label={`Add a step to ${g.title}`} /><button className="btn">Add</button></form>
      {g.notes && <p className="mt-2 text-[13px] text-muted italic">{g.notes}</p>}
      <button className={`btn mt-3 ${g.done ? '' : 'btn-primary'}`} onClick={complete}>{g.done ? 'Reopen goal' : 'Mark complete'}</button>
    </Card>
  )
}

export default function Goals() {
  const { data } = useStore()
  const edit = useGoals()
  const [tab, setTab] = useState('All')
  const list = data.goals.filter(g => tab === 'All' || (tab === 'Completed' ? g.done : g.scope === tab))
  return (
    <>
      <PageHead title="Goals" sub="Big dreams in small, doable steps"><AddButton onClick={() => edit.edit({ scope: ['All', 'Completed'].includes(tab) ? 'Yearly' : tab })}>New goal</AddButton></PageHead>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <Stat value={data.goals.length} label="Goals set" /><Stat value={data.goals.filter(g => g.done).length} label="Completed" />
        <Stat value={avg(data.goals.map(goalProgress)) + '%'} label="Average progress" /><Stat value={data.goals.reduce((n, g) => n + (g.milestones || []).filter(m => m.done).length, 0)} label="Milestones reached" />
      </div>
      <Tabs items={['All', 'Yearly', 'Quarterly', 'Monthly', 'Weekly', 'Completed']} value={tab} onChange={setTab} />
      {list.length ? <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3 items-start">{list.map(g => <Goal key={g.id} g={g} />)}</div>
        : <Card><Empty action="Add a goal" onAction={() => edit.edit()}>No goals here yet.</Empty></Card>}
    </>
  )
}
