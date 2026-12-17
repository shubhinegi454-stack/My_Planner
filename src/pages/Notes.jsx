import React, { useState } from 'react'
import { Pin, FolderPlus } from 'lucide-react'
import { useStore, uid } from '../lib/store.jsx'
import { Card, PageHead, Empty, Actions, AddButton, Tabs, Tick, useUI } from '../components/ui.jsx'
import { today, fmt } from '../lib/dates.js'

export default function Notes() {
  const { data, set, add, update, remove } = useStore()
  const { form, confirm, toast } = useUI()
  const [q, setQ] = useState(''), [folder, setFolder] = useState('All'), [quick, setQuick] = useState(''), [open, setOpen] = useState('')
  const note = data.notes.find(n => n.id === open)
  const create = extra => { const id = uid(); add('notes', { id, title: '', body: '', folder: folder === 'All' ? data.folders[0] || '' : folder, tags: '', pinned: false, checklist: [], updated: today(), ...extra }); return id }
  const patch = p => update('notes', note.id, { ...p, updated: today() })
  const list = data.notes.filter(n => (folder === 'All' || n.folder === folder) && (n.title + n.body + n.tags + (n.checklist || []).map(c => c.text).join(' ')).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.pinned - a.pinned || b.updated.localeCompare(a.updated))
  const newFolder = () => form({ title: 'New folder', fields: [{ name: 'name', label: 'Folder name', required: true }], onSubmit: v => { if (!data.folders.includes(v.name.trim())) set({ folders: [...data.folders, v.name.trim()] }); setFolder(v.name.trim()) } })
  const delFolder = () => confirm('Delete this folder?', 'Its notes are kept and moved out of the folder.', () => { set(d => ({ folders: d.folders.filter(f => f !== folder), notes: d.notes.map(n => n.folder === folder ? { ...n, folder: '' } : n) })); setFolder('All') })
  return (
    <>
      <PageHead title="Notes" sub="Catch thoughts before they drift">
        <button className="btn" onClick={newFolder}><FolderPlus size={15} />Folder</button>
        <AddButton onClick={() => setOpen(create({ title: 'New note' }))}>New note</AddButton>
      </PageHead>
      <form className="flex gap-2 mb-4" onSubmit={e => { e.preventDefault(); if (!quick.trim()) return; create({ body: quick.trim() }); setQuick(''); toast('Captured') }}>
        <input className="field" value={quick} onChange={e => setQuick(e.target.value)} placeholder="Quick capture: type a thought and press Enter" aria-label="Quick capture" /><button className="btn btn-primary">Capture</button></form>
      <div className="flex flex-wrap items-start gap-2"><Tabs items={['All', ...data.folders]} value={folder} onChange={setFolder} />{folder !== 'All' && <Actions label={folder + ' folder'} onDelete={delFolder} />}</div>
      <input className="field mb-4" value={q} onChange={e => setQ(e.target.value)} placeholder="Search notes and tags" aria-label="Search notes" />
      <div className={`grid gap-4 items-start ${note ? 'xl:grid-cols-[1fr_440px]' : ''}`}>
        {list.length ? <div className={`grid gap-3 sm:grid-cols-2 ${note ? '' : 'xl:grid-cols-4'}`}>{list.map(n => (
          <article key={n.id} className="glass p-4 lift min-w-0" style={{ outline: n.id === open ? '2px solid var(--accent)' : 'none' }}>
            <div className="flex gap-1 items-start"><button className="flex-1 text-left min-w-0" onClick={() => setOpen(n.id)}><h3 className="text-lg break-words">{n.title || 'Quick thought'}</h3></button>
              <button className="icon-btn" aria-pressed={n.pinned} aria-label="Pin note" onClick={() => update('notes', n.id, { pinned: !n.pinned })}><Pin size={15} fill={n.pinned ? 'var(--accent)' : 'none'} /></button></div>
            <button className="text-left w-full" onClick={() => setOpen(n.id)}><p className="text-[13px] whitespace-pre-wrap line-clamp-4 break-words">{n.body}</p>
              {n.checklist?.length > 0 && <p className="text-muted text-[12px]">{n.checklist.filter(c => c.done).length}/{n.checklist.length} checked</p>}
              <p className="text-muted text-[12px] mt-2">{[n.folder, fmt(n.updated)].filter(Boolean).join(' · ')} {n.tags.split(',').filter(t => t.trim()).map(t => <span key={t} className="ml-1 text-accent">#{t.trim()}</span>)}</p></button>
          </article>))}</div> : <Card><Empty>{data.notes.length ? 'No notes match.' : 'No notes yet. Capture your first thought above.'}</Empty></Card>}
        {note && <Card title="Editing" action={<><button className="btn" onClick={() => setOpen('')}>Done</button><Actions label="note" onDelete={() => confirm('Delete this note?', 'It will be gone for good.', () => { remove('notes', note.id); setOpen('') })} /></>} className="xl:sticky xl:top-4">
          <input className="field mb-2 font-display text-xl" value={note.title} onChange={e => patch({ title: e.target.value })} placeholder="Title" aria-label="Note title" />
          <textarea className="field mb-2" rows={8} value={note.body} onChange={e => patch({ body: e.target.value })} placeholder="Write freely" aria-label="Note body" />
          {(note.checklist || []).map(c => <div key={c.id} className="flex gap-2 items-center mb-1"><Tick on={c.done} label={c.text || 'item'} onClick={() => patch({ checklist: note.checklist.map(x => x.id === c.id ? { ...x, done: !x.done } : x) })} />
            <input className="field !py-1" value={c.text} aria-label="Checklist item" onChange={e => patch({ checklist: note.checklist.map(x => x.id === c.id ? { ...x, text: e.target.value } : x) })} /><Actions label="item" onDelete={() => patch({ checklist: note.checklist.filter(x => x.id !== c.id) })} /></div>)}
          <AddButton primary={false} onClick={() => patch({ checklist: [...(note.checklist || []), { id: uid(), text: '', done: false }] })}>Checklist item</AddButton>
          <div className="grid grid-cols-2 gap-2 mt-3"><label><span className="label">Folder</span><select className="field" value={note.folder} onChange={e => patch({ folder: e.target.value })}><option value="">None</option>{data.folders.map(f => <option key={f}>{f}</option>)}</select></label>
            <label><span className="label">Tags, comma separated</span><input className="field" value={note.tags} onChange={e => patch({ tags: e.target.value })} /></label></div>
          <p className="text-muted text-[12px] mt-2">Saved as you type.</p>
        </Card>}
      </div>
    </>
  )
}
