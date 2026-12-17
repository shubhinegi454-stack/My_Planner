import React, { useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { Card, PageHead, Empty, AddButton, Tabs } from '../components/ui.jsx'
import { TaskRow, useTasks } from '../components/items.jsx'
import { today } from '../lib/dates.js'
import { FOCUS } from '../lib/stats.js'

export default function Todo() {
  const { data, add } = useStore()
  const tasks = useTasks()
  const [tab, setTab] = useState('Open'), [q, setQ] = useState(''), [cat, setCat] = useState(''), [pri, setPri] = useState(''), [quick, setQuick] = useState('')
  const rank = { High: 0, Medium: 1, Low: 2 }
  const list = data.tasks
    .filter(x => tab === 'All' || (tab === 'Done' ? x.done : tab === 'Overdue' ? !x.done && (x.deadline || x.date) && (x.deadline || x.date) < today() : !x.done))
    .filter(x => (!cat || x.category === cat) && (!pri || x.priority === pri) && (x.title + x.desc).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.done - b.done || rank[a.priority] - rank[b.priority] || (a.date || '9').localeCompare(b.date || '9'))
  const reveal = () => { setTab('Open'); setQ(''); setCat(''); setPri('') } // so a new task is not hidden by a filter
  const submit = e => { e.preventDefault(); if (!quick.trim()) return; add('tasks', { title: quick.trim(), desc: '', date: today(), priority: 'Medium', category: data.focus[0] || 'Personal Growth', done: false }); setQuick(''); reveal() }
  return (
    <>
      <PageHead title="To-Do List" sub={`${data.tasks.filter(x => !x.done).length} open · ${data.tasks.filter(x => x.done).length} done`}><AddButton onClick={() => tasks.edit({ date: today() }, reveal)}>New task</AddButton></PageHead>
      <Card>
        <form onSubmit={e => e.preventDefault()} onKeyDown={e => e.key === 'Enter' && submit(e)} className="flex gap-2 mb-4"><input className="field" value={quick} onChange={e => setQuick(e.target.value)} placeholder="Quick add a task for today and press Enter" aria-label="Quick add task" /><button type="button" className="btn btn-primary" onClick={submit}>Add</button></form>
        <Tabs items={['Open', 'Overdue', 'Done', 'All']} value={tab} onChange={setTab} />
        <div className="grid sm:grid-cols-3 gap-2 mb-3">
          <input className="field" value={q} onChange={e => setQ(e.target.value)} placeholder="Search tasks" aria-label="Search tasks" />
          <select className="field" value={cat} onChange={e => setCat(e.target.value)} aria-label="Category"><option value="">All categories</option>{FOCUS.map(c => <option key={c}>{c}</option>)}</select>
          <select className="field" value={pri} onChange={e => setPri(e.target.value)} aria-label="Priority"><option value="">All priorities</option>{['High', 'Medium', 'Low'].map(c => <option key={c}>{c}</option>)}</select>
        </div>
        {list.length ? <ul>{list.map(x => <TaskRow key={x.id} task={x} showDate />)}</ul> : <Empty>{data.tasks.length ? 'No tasks match this view.' : 'Your list is clear. Add the first thing on your mind.'}</Empty>}
      </Card>
    </>
  )
}
