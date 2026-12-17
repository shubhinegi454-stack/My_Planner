import React, { useState } from 'react'
import { useStore, uid } from '../lib/store.jsx'
import { Card, PageHead, Empty, Actions, AddButton, useUI } from '../components/ui.jsx'
import { today, fmt } from '../lib/dates.js'
import { MOODS } from './Wellness.jsx'

const KINDS = ['Daily entry', 'Free writing', 'Gratitude', 'Mood', 'Reflection', 'Daily highlight', 'Memory']
const PROMPTS = ['Dear future me...', 'Today I felt...', 'Something I learned today...', 'Three things I am grateful for...', 'My biggest win today...']
const fresh = () => ({ id: '', date: today(), kind: 'Daily entry', title: '', body: '', mood: '' })

export default function Journal() {
  const { data, set } = useStore()
  const { toast, confirm } = useUI()
  const [e, setE] = useState(fresh), [q, setQ] = useState(''), [kind, setKind] = useState(''), [dirty, setDirty] = useState(false)
  const change = p => { setE(s => ({ ...s, ...p })); setDirty(true) }
  const open = v => { const go = () => { setE(v); setDirty(false) }; dirty && (e.body || e.title) ? confirm('Leave this page?', 'The words you have not saved will be lost.', go, 'Discard') : go() }
  const save = () => {
    if (!e.body.trim() && !e.title.trim()) return toast('Write a few words first.')
    const id = e.id || uid(), v = { ...e, id }
    set(d => ({ journal: d.journal.some(x => x.id === id) ? d.journal.map(x => x.id === id ? v : x) : [...d.journal, v] }))
    setE(v); setDirty(false); toast('Entry saved')
  }
  const list = data.journal.filter(x => (!kind || x.kind === kind) && (x.title + ' ' + x.body + ' ' + x.date + ' ' + x.mood).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.date.localeCompare(a.date))
  return (
    <>
      <PageHead title="Journal" sub="A quiet page that is only yours"><AddButton onClick={() => open(fresh())}>New page</AddButton></PageHead>
      <div className="grid gap-4 xl:grid-cols-[1fr_360px] items-start">
        <Card>
          <div className="flex flex-wrap gap-2 mb-3">
            <input type="date" className="field !w-auto" value={e.date} onChange={x => x.target.value && change({ date: x.target.value })} aria-label="Entry date" />
            <select className="field !w-auto" value={e.kind} onChange={x => change({ kind: x.target.value })} aria-label="Entry type">{KINDS.map(k => <option key={k}>{k}</option>)}</select>
            <select className="field !w-auto" value={e.mood} onChange={x => change({ mood: x.target.value })} aria-label="Mood"><option value="">Mood</option>{MOODS.map(k => <option key={k}>{k}</option>)}</select>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-3">{PROMPTS.map(p => <button key={p} className="chip !text-[12.5px]" onClick={() => change({ body: (e.body ? e.body.trimEnd() + '\n\n' : '') + p + ' ' })}>{p}</button>)}</div>
          <input className="w-full bg-transparent font-display text-3xl mb-2 border-b pb-2" style={{ borderColor: 'var(--line)' }} value={e.title} onChange={x => change({ title: x.target.value })} placeholder="Give this page a title" aria-label="Title" />
          <textarea className="w-full bg-transparent resize-y text-[16px]" rows={14} value={e.body} onChange={x => change({ body: x.target.value })} placeholder="Dear diary..." aria-label="Entry"
            style={{ lineHeight: '32px', backgroundImage: 'repeating-linear-gradient(transparent 0 31px, color-mix(in srgb,var(--accent) 22%,transparent) 31px 32px)', backgroundAttachment: 'local' }} />
          <div className="flex justify-between items-center mt-3 gap-2"><span className="text-muted text-[12px]">{dirty ? 'Not saved yet' : e.id ? 'Saved' : ''}</span><button className="btn btn-primary" onClick={save}>Save entry</button></div>
        </Card>
        <Card title="Past pages">
          <input className="field mb-2" value={q} onChange={x => setQ(x.target.value)} placeholder="Search your entries" aria-label="Search entries" />
          <select className="field mb-2" value={kind} onChange={x => setKind(x.target.value)} aria-label="Filter by type"><option value="">All kinds</option>{KINDS.map(k => <option key={k}>{k}</option>)}</select>
          {list.length ? <ul className="max-h-[520px] overflow-y-auto scroll-thin">{list.map(x => <li key={x.id} className="flex gap-2 border-t py-2" style={{ borderColor: 'var(--line)' }}>
            <button className="flex-1 text-left min-w-0" onClick={() => open(x)}><div className="label">{fmt(x.date, { day: 'numeric', month: 'short', year: 'numeric' })} · {x.kind}</div><div className="font-display text-lg truncate">{x.title || 'Untitled'}</div><div className="text-muted text-[13px] line-clamp-2 break-words">{x.body}</div></button>
            <Actions label={x.title || 'entry'} onEdit={() => open(x)} onDelete={() => confirm('Delete this entry?', 'It will be gone for good.', () => { set(d => ({ journal: d.journal.filter(y => y.id !== x.id) })); if (e.id === x.id) { setE(fresh()); setDirty(false) } })} />
          </li>)}</ul> : <Empty>{data.journal.length ? 'No entries match.' : 'Your first page is waiting.'}</Empty>}
        </Card>
      </div>
    </>
  )
}
