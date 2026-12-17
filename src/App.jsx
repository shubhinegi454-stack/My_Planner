import React, { useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { LayoutDashboard, Images, Sun, CalendarDays, ListTodo, Repeat, Target, GraduationCap, Wallet, HeartPulse, BookHeart, StickyNote, ChartPie, Flower2, Settings, PanelLeftClose, PanelLeftOpen, Menu, Bell, X } from 'lucide-react'
import { useStore } from './lib/store.jsx'
import { applyTheme } from './lib/themes.js'
import { today, addDays, fmt } from './lib/dates.js'
import { scheduled } from './lib/stats.js'
import { useUI } from './components/ui.jsx'
import { useTimerWatcher } from './lib/timer.js'
import Intro from './pages/Intro.jsx'
import Onboarding from './pages/Onboarding.jsx'
import Overview from './pages/Overview.jsx'
import Vision from './pages/Vision.jsx'
import Today from './pages/Today.jsx'
import Calendar from './pages/Calendar.jsx'
import Todo from './pages/Todo.jsx'
import Habits from './pages/Habits.jsx'
import Goals from './pages/Goals.jsx'
import Study from './pages/Study.jsx'
import Finance from './pages/Finance.jsx'
import Wellness from './pages/Wellness.jsx'
import Journal from './pages/Journal.jsx'
import Notes from './pages/Notes.jsx'
import Analytics from './pages/Analytics.jsx'
import Year from './pages/Year.jsx'
import Prefs from './pages/Prefs.jsx'

export const NAV = [
  ['overview', 'Overview', LayoutDashboard, Overview], ['vision', 'Vision Board', Images, Vision], ['today', 'Today', Sun, Today],
  ['calendar', 'Calendar', CalendarDays, Calendar], ['todo', 'To-Do List', ListTodo, Todo], ['habits', 'Habits', Repeat, Habits],
  ['goals', 'Goals', Target, Goals], ['study', 'Study Planner', GraduationCap, Study], ['finance', 'Finance Tracker', Wallet, Finance],
  ['wellness', 'Fitness & Wellness', HeartPulse, Wellness], ['journal', 'Journal', BookHeart, Journal], ['notes', 'Notes', StickyNote, Notes],
  ['analytics', 'Analytics', ChartPie, Analytics], ['year', 'Year 2027', Flower2, Year], ['prefs', 'Settings', Settings, Prefs],
]
const fromHash = () => { const h = location.hash.slice(1); return NAV.some(n => n[0] === h) ? h : 'overview' }

export function reminders(data) {
  if (!data.notify.enabled) return []
  const t = today(), now = new Date().toTimeString().slice(0, 5), out = []
  if (data.notify.tasks) data.tasks.filter(x => !x.done).forEach(x => {
    if (x.reminder && x.date === t && x.reminder <= now) out.push({ id: `r-${x.id}-${t}-${x.reminder}`, text: `Reminder: ${x.title}`, page: 'today' })
    if (x.deadline && x.deadline <= addDays(t, 1)) out.push({ id: `d-${x.id}-${x.deadline}`, text: `${x.deadline < t ? 'Overdue' : 'Due ' + fmt(x.deadline)}: ${x.title}`, page: 'todo' })
  })
  if (data.notify.events) data.events.forEach(e => {
    if (e.remind === '' || e.remind == null || e.remind === 'none') return
    const date = e.repeat === 'yearly' ? t.slice(0, 4) + e.date.slice(4) : e.date
    if (date >= t && addDays(date, -Number(e.remind)) <= t) out.push({ id: `e-${e.id}-${date}`, text: `${e.title} · ${date === t ? 'today' : fmt(date)}${e.time ? ' ' + e.time : ''}`, page: 'calendar' })
  })
  if (data.notify.habitTime && data.notify.habitTime <= now) {
    const left = data.habits.filter(h => scheduled(h, t) && !h.log?.[t]).length
    if (left) out.push({ id: `h-${t}`, text: `${left} habit${left > 1 ? 's' : ''} still open today`, page: 'habits' })
  }
  return out
}

export function useClock(ms = 1000) {
  const [now, setNow] = useState(new Date())
  useEffect(() => { const i = setInterval(() => setNow(new Date()), ms); return () => clearInterval(i) }, [ms])
  return now
}

export default function App() {
  const { data, set, saveError } = useStore()
  const [entered, setEntered] = useState(false) // the entrance plays every time the planner opens
  const [page, setPage] = useState(fromHash)
  useEffect(() => { applyTheme(data) }, [data.theme, data.mode, data.pink, data.font])
  useEffect(() => { const f = () => setPage(fromHash()); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f) }, [])
  const go = p => { setPage(p); try { history.replaceState(null, '', '#' + p) } catch {} window.scrollTo(0, 0) }
  const [leaving, setLeaving] = useState(false)
  const begin = () => { setLeaving(true); setTimeout(() => { enter(true); setLeaving(false) }, 650) }
  const enter = v => { setEntered(v) }

  return (
    <MotionConfig reducedMotion="user">
      {!entered ? <motion.div animate={{ opacity: leaving ? 0 : 1, scale: leaving ? 1.04 : 1 }} transition={{ duration: .65 }}><Intro returning={data.onboarded} onBegin={begin} /></motion.div>
        : !data.onboarded ? <motion.div key="on" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .9 }}><div className="aurora" /><Onboarding onDone={() => go('overview')} /></motion.div>
        : <motion.div key="app" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .9 }}><div className="aurora" /><Shell page={page} go={go} replay={() => enter(false)} saveError={saveError} /></motion.div>}
    </MotionConfig>
  )
}

function Shell({ page, go, replay, saveError }) {
  const { data, set } = useStore()
  const { toast } = useUI()
  const [slim, setSlim] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [bell, setBell] = useState(false)
  const now = useClock()
  useTimerWatcher()
  const all = reminders(data)
  const unread = all.filter(r => !data.seen.includes(r.id))
  // announce each reminder once, while the planner is open
  const [announced] = useState(() => new Set())
  useEffect(() => { unread.forEach(r => { if (!announced.has(r.id)) { announced.add(r.id); toast(r.text) } }) })
  const Page = NAV.find(n => n[0] === page)[3]
  const name = data.profile.name || 'lovely'
  const h = now.getHours()
  const greet = h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'

  const nav = (mobile) => (
    <nav className="flex flex-col gap-1">
      {NAV.map(([id, label, Icon]) => (
        <button key={id} onClick={() => { go(id); setDrawer(false) }} aria-current={page === id ? 'page' : undefined} title={label} aria-label={label}
          className={`nav-item relative flex items-center gap-3 rounded-full px-3 py-2 text-left transition ${slim && !mobile ? 'justify-center' : ''}`}>
          {page === id && <motion.span layoutId={mobile ? 'pm' : 'pd'} className="nav-pill absolute inset-0 rounded-full" />}
          <Icon size={18} className="relative flex-none" />{(!slim || mobile) && <span className="relative font-medium">{label}</span>}
        </button>
      ))}
    </nav>
  )

  return (
    <div className="flex gap-4 p-4 max-w-[1560px] mx-auto">
      <aside className={`rail hidden lg:flex flex-col p-3 sticky top-4 self-start max-h-[calc(100vh-2rem)] overflow-y-auto scroll-thin flex-none transition-all ${slim ? 'w-[68px]' : 'w-56'}`}>
        <div className={`flex items-center mb-3 ${slim ? 'justify-center' : 'justify-between pl-2'}`}>
          {!slim && <span className="font-display text-lg tracking-[.16em]">PROJECT ME</span>}
          <button className="icon-btn" onClick={() => setSlim(!slim)} aria-label={slim ? 'Expand sidebar' : 'Collapse sidebar'}>{slim ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}</button>
        </div>
        {nav(false)}
      </aside>

      <AnimatePresence>
        {drawer && <motion.div className="fixed inset-0 z-40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ background: 'rgba(40,20,40,.4)' }} onClick={() => setDrawer(false)}>
          <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} className="rail h-full w-64 p-3 overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-2 pl-2"><span className="font-display tracking-[.16em]">PROJECT ME</span><button className="icon-btn" onClick={() => setDrawer(false)} aria-label="Close menu"><X size={18} /></button></div>
            {nav(true)}
          </motion.aside>
        </motion.div>}
      </AnimatePresence>

      <div className="flex-1 min-w-0">
        <header className="glass px-4 py-3 mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 relative z-30">
          <button className="icon-btn lg:hidden" onClick={() => setDrawer(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="mr-auto min-w-0">
            <div className="label">✿ Project Me</div>
            <div className="font-display quote leading-tight">Become who you choose to be.</div>
            <div className="text-muted text-[13px]">{greet}, {name}</div>
          </div>
          <div className="text-right leading-tight">
            <div className="font-display text-xl num">{now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</div>
            <div className="text-muted text-[13px]">{now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
          </div>
          <div className="relative">
            <button className="icon-btn" aria-label={`Notifications, ${unread.length} new`} aria-expanded={bell} onClick={() => setBell(!bell)}><Bell size={19} />
              {unread.length > 0 && <span className="absolute -top-0.5 -right-0.5 text-[10px] text-white rounded-full min-w-[16px] h-4 px-1 grid place-items-center" style={{ background: 'var(--accent)' }}>{unread.length}</span>}</button>
            {bell && <div className="glass absolute right-0 top-11 w-72 p-3 z-40" style={{ background: 'var(--solid)' }}>
              <div className="flex justify-between items-center mb-1"><b>Notifications</b>{unread.length > 0 && <button className="text-accent text-[13px] font-semibold" onClick={() => set({ seen: [...data.seen, ...unread.map(r => r.id)].slice(-200) })}>Mark all read</button>}</div>
              {!all.length && <p className="text-muted text-[13px]">You're all caught up. Reminders show here while the planner is open.</p>}
              <ul className="max-h-64 overflow-y-auto">{all.map(r => <li key={r.id}><button className="w-full text-left py-2 border-t" style={{ borderColor: 'var(--line)', opacity: data.seen.includes(r.id) ? .6 : 1 }} onClick={() => { go(r.page); setBell(false) }}>{r.text}</button></li>)}</ul>
            </div>}
          </div>
          <button onClick={() => go('prefs')} aria-label="Profile" className="w-10 h-10 rounded-full grid place-items-center text-white font-display text-lg flex-none" style={{ background: 'linear-gradient(135deg,var(--g1),var(--g2))', boxShadow: '0 0 0 3px var(--line), 0 0 20px var(--deep)' }}>{name[0].toUpperCase()}</button>
        </header>
        {saveError && <p className="glass p-3 mb-4 font-semibold" role="alert">Your browser refused to save. Private browsing or full storage can cause this. Export a backup from Settings before closing.</p>}
        <motion.main key={page} initial={{ y: 12 }} animate={{ y: 0 }} className="pb-16"><Page go={go} replay={replay} /></motion.main>
      </div>
    </div>
  )
}
