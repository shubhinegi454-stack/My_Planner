// One card that lists, adds, edits and deletes a collection.
import React from 'react'
import { useStore } from '../lib/store.jsx'
import { useUI, Card, Empty, AddButton, Actions } from './ui.jsx'

export default function ListCard({ title, k, fields, noun, render, empty, sort, filter, initial = {}, className, children, onDelete, addLabel }) {
  const { data, upsert, remove } = useStore()
  const { form, confirm, toast } = useUI()
  let items = data[k]
  if (filter) items = items.filter(filter)
  if (sort) items = [...items].sort(sort)
  const edit = (it = {}) => form({ title: it.id ? `Edit ${noun}` : `New ${noun}`, fields, initial: it.id ? it : { ...initial }, onSubmit: v => { upsert(k, v); toast('Saved') } })
  const del = it => confirm(`Delete this ${noun}?`, 'This removes it for good.', () => { remove(k, it.id); onDelete?.(it) })
  return (
    <Card title={title} className={className} action={<AddButton primary={false} onClick={() => edit()}>{addLabel || 'Add'}</AddButton>}>
      {children}
      {items.length ? <ul className="max-h-[420px] overflow-y-auto scroll-thin">{items.map(it => (
        <li key={it.id} className="flex items-start gap-2 py-2.5 border-t" style={{ borderColor: 'var(--line)' }}>
          <div className="flex-1 min-w-0 break-words">{render(it)}</div>
          <Actions label={it.title || it.name || noun} onEdit={() => edit(it)} onDelete={() => del(it)} />
        </li>))}</ul> : <Empty>{empty}</Empty>}
    </Card>
  )
}
