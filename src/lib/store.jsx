import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
import { today } from './dates.js'

export const KEY = 'project-me-v1'
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

export const blank = () => ({
  v: 1, onboarded: false, profile: { name: '' },
  theme: 'rose', mode: 'light', pink: '', font: 'editorial', currency: 'INR', focus: [],
  notify: { enabled: true, events: true, tasks: true, habitTime: '' }, seen: [],
  tasks: [], events: [], habits: [], goals: [], vision: [],
  subjects: [], timetable: [], sessions: [], assignments: [], exams: [], projects: [], skills: [], courses: [], books: [],
  study: { weeklyHours: 10, dailyMin: 60, work: 25, brk: 5 },
  budgets: {}, tx: [], savings: [],
  wellness: {}, workouts: [], routine: [],
  selfItems: ['Ten quiet minutes', 'Go outside', 'Phone-free hour'],
  journal: [], reflections: {}, notes: [], folders: ['Personal', 'Ideas', 'Study'],
  monthly: {}, quarterly: {}, timer: null,
})

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) { const d = JSON.parse(raw); const b = blank(); return { ...b, ...d, study: { ...b.study, ...d.study }, notify: { ...b.notify, ...d.notify } } }
  } catch {}
  return blank()
}

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

export function StoreProvider({ children }) {
  const [data, setData] = useState(load)
  const [saveError, setSaveError] = useState(false)
  const skip = useRef(true)
  useEffect(() => {
    if (skip.current) { skip.current = false; return }
    try { localStorage.setItem(KEY, JSON.stringify(data)); setSaveError(false) } catch { setSaveError(true) }
  }, [data])
  // keep two open tabs in step
  useEffect(() => {
    const f = e => { if (e.key === KEY && e.newValue) { try { skip.current = true; setData(JSON.parse(e.newValue)) } catch {} } }
    window.addEventListener('storage', f); return () => window.removeEventListener('storage', f)
  }, [])

  const set = useCallback(patch => setData(d => ({ ...d, ...(typeof patch === 'function' ? patch(d) : patch) })), [])
  const add = useCallback((key, item) => set(d => ({ [key]: [...d[key], { id: uid(), created: today(), ...item }] })), [set])
  const update = useCallback((key, id, patch) => set(d => ({ [key]: d[key].map(x => x.id === id ? { ...x, ...(typeof patch === 'function' ? patch(x) : patch) } : x) })), [set])
  const remove = useCallback((key, id) => set(d => ({ [key]: d[key].filter(x => x.id !== id) })), [set])
  const upsert = useCallback((key, item) => item.id ? update(key, item.id, item) : add(key, item), [add, update])
  const day = useCallback((date, patch) => set(d => {
    const cur = d.wellness[date] || {}
    return { wellness: { ...d.wellness, [date]: { ...cur, ...(typeof patch === 'function' ? patch(cur) : patch) } } }
  }), [set])

  return <Ctx.Provider value={{ data, set, add, update, remove, upsert, day, saveError }}>{children}</Ctx.Provider>
}
