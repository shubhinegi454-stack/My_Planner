// Rows and editors shared by several pages.
import React from 'react'
import { Flame } from 'lucide-react'
import { useStore } from '../lib/store.jsx'
import { useUI, Tick, Actions } from './ui.jsx'
import { taskFields, habitFields, goalFields, eventFields } from '../lib/forms.js'
import { today, fmt } from '../lib/dates.js'
import { KEY } from '../lib/store.jsx'
import { streak, streakUnit } from '../lib/stats.js'

function useEditor(key, fields, noun, extra = {}) {
  const { data, upsert, remove } = useStore()
  const { form, confirm, toast } = useUI()
  return {
    edit: (item = {}, after) => form({ title: item.id ? `Edit ${noun}` : `New ${noun}`, fields, initial: item, onSubmit: v => {
      if (key === 'tasks') {
        v.title = v.title.trim()
        // write once up front, so a full or blocked storage is reported instead of "saved"
        const list = item.id ? data.tasks.map(x => x.id === item.id ? { ...x, ...v } : x) : [...data.tasks, { ...extra, ...v }]
        try { localStorage.setItem(KEY, JSON.stringify({ ...data, tasks: list })) } catch { return 'Could not save. Browser storage is full or blocked. Free some space or leave private browsing, then try again.' }
      }
      upsert(key, item.id ? v : { ...extra, ...v })
      toast(`${noun[0].toUpperCase() + noun.slice(1)} saved` + (key === 'tasks' && v.date !== today() ? (v.date ? ` for ${fmt(v.date)}` : ' to your To-Do List') : ''))
      after?.(v)
    } }),
    del: item => confirm(`Delete this ${noun}?`, `“${item.title || item.name}” will be removed for good.`, () => { remove(key, item.id); toast('Deleted') }),
  }
}
export const useTasks = () => useEditor('tasks', taskFields, 'task', { done: false })
export const useHabits = () => useEditor('habits', habitFields, 'habit', { log: {} })
export const useGoals = () => useEditor('goals', goalFields, 'goal', { milestones: [], done: false })
export const useEvents = () => useEditor('events', eventFields, 'event')

const PCOL = { High: '#c2456f', Medium: '#b7832f', Low: '#5b8f7b' }
export function TaskRow({ task, showDate, compact }) {
  const { update } = useStore()
  const { toast } = useUI()
  const { edit, del } = useTasks()
  const toggle = () => { update('tasks', task.id, { done: !task.done, doneAt: task.done ? '' : today() }); if (!task.done) toast('Nicely done') }
  return (
    <li className="flex items-start gap-3 py-2.5 border-t" style={{ borderColor: 'var(--line)' }}>
      <Tick on={task.done} onClick={toggle} label={`Complete ${task.title}`} />
      <div className="flex-1 min-w-0">
        <div className={`font-semibold break-words ${task.done ? 'line-through opacity-55' : ''}`}>{task.title}</div>
        {!compact && task.desc && <div className="text-muted text-[13px] break-words">{task.desc}</div>}
        <div className="text-muted text-[12px] flex flex-wrap gap-x-2">
          <span style={{ color: PCOL[task.priority], fontWeight: 700 }}>{task.priority}</span><span>{task.category}</span>
          {task.start && <span className="num">{task.start}{task.end && '–' + task.end}</span>}
          {showDate && <span>{task.date ? fmt(task.date) : 'No day set'}</span>}
          {task.deadline && <span>Due {fmt(task.deadline)}</span>}
        </div>
      </div>
      {!compact && <Actions label={task.title} onEdit={() => edit(task)} onDelete={() => del(task)} />}
    </li>
  )
}

export function HabitRow({ habit, date = today(), manage }) {
  const { update } = useStore()
  const { edit, del } = useHabits()
  const on = habit.log?.[date]
  const s = streak(habit)
  return (
    <li className="flex items-center gap-3 py-2.5 border-t" style={{ borderColor: 'var(--line)' }}>
      <Tick on={on} label={`Mark ${habit.name}`} onClick={() => update('habits', habit.id, h => ({ log: { ...h.log, [date]: !h.log?.[date] } }))} />
      <span className="flex-1 min-w-0 font-semibold break-words">{habit.name}</span>
      <span className="text-[12px] text-muted flex items-center gap-1 num" title="Current streak"><Flame size={13} className="text-accent" />{s} {streakUnit(habit)}{s === 1 ? '' : 's'}</span>
      {manage && <Actions label={habit.name} onEdit={() => edit(habit)} onDelete={() => del(habit)} />}
    </li>
  )
}
