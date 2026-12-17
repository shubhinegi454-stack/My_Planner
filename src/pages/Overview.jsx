import React from 'react'
import { useStore } from '../lib/store.jsx'
import { Card, Empty, Bar, Ring, AddButton } from '../components/ui.jsx'
import { Bars, Wheel } from '../components/charts.jsx'
import { TaskRow, HabitRow, useTasks, useHabits, useGoals, useEvents } from '../components/items.jsx'
import { today, weekDays, DOW, fmt, addDays, year2027Progress } from '../lib/dates.js'
import { pct, avg, scheduled, dayScore, goalProgress, balance, studyMinutes, money, fmtMoney } from '../lib/stats.js'
import { upcoming } from './Calendar.jsx'

const QUOTES = [
  'Small steps, taken daily, become the life you wanted.', 'You do not have to do it all today. Just do today kindly.', 'Discipline is a love letter to your future self.',
  'Rest is part of the plan, not a break from it.', 'Begin before you feel ready.', 'What you water grows.', 'Progress counts even when it is quiet.',
  'Choose the version of you that keeps small promises.', 'Your pace is still a pace.', 'Make room for the things you say you love.',
]
export default function Overview({ go }) {
  const { data, day } = useStore()
  const tasks = useTasks(), habits = useHabits(), goals = useGoals(), events = useEvents()
  const t = today(), yp = year2027Progress()
  const todays = data.tasks.filter(x => x.date === t)
  const due = data.habits.filter(h => scheduled(h, t))
  const habitPct = pct(due.filter(h => h.log?.[t]).length, due.length)
  const week = weekDays(t)
  const weekData = week.map((d, i) => ({ name: DOW[i], value: d <= t ? dayScore(data, d).score : 0 }))
  const monthly = data.goals.filter(g => !g.done && (g.scope === 'Monthly' || g.scope === 'Yearly')).sort((a, b) => (a.scope === 'Monthly' ? -1 : 1)).slice(0, 4)
  const energy = data.wellness[t]?.energy
  const soon = upcoming(data, t).slice(0, 4)
  const studied = studyMinutes(data, week)
  const m = money(data, t.slice(0, 7))
  const bal = balance(data)
  const quote = QUOTES[Math.floor(new Date(t).getTime() / 864e5) % QUOTES.length]

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-12">
      <section className="glass p-5 md:col-span-2 xl:col-span-12 flex flex-wrap items-center gap-5">
        <div className="mr-auto"><h1 className="text-3xl">{yp.untilStart ? `${yp.untilStart} days until 2027` : `${yp.left} days left of 2027`}</h1>
          <p className="text-muted">{yp.untilStart ? 'A head start. Everything you track now is saved.' : `${yp.pct.toFixed(1)}% of the year has passed.`}</p></div>
        <blockquote className="font-display italic text-lg max-w-md">“{quote}”<div className="label not-italic font-body mt-1">Daily quote</div></blockquote>
      </section>

      <Card title="Today's Tasks" onOpen={() => go('today')} className="xl:col-span-4" action={<AddButton onClick={() => tasks.edit({ date: t })}>Task</AddButton>}>
        {todays.length ? <><p className="text-muted text-[13px]">{todays.filter(x => x.done).length} of {todays.length} done</p><ul className="max-h-72 overflow-y-auto scroll-thin">{todays.map(x => <TaskRow key={x.id} task={x} compact />)}</ul></>
          : <Empty>Nothing planned yet. What would make today feel good?</Empty>}
      </Card>
      <Card title="Daily Habits" onOpen={() => go('habits')} className="xl:col-span-4">
        {due.length ? <><div className="flex justify-center mb-2"><Ring value={habitPct} label="today" /></div><ul className="max-h-52 overflow-y-auto scroll-thin">{due.map(h => <HabitRow key={h.id} habit={h} />)}</ul></>
          : <Empty action="Add habit" onAction={() => habits.edit()}>No habits for today.</Empty>}
      </Card>
      <Card title="Weekly Productivity" onOpen={() => go('analytics')} className="xl:col-span-4">
        <p className="text-muted text-[13px] mb-2">Share of tasks and habits completed each day</p>
        <Bars data={weekData} max={100} name="Completed" height={210} />
      </Card>

      <Card title="Monthly Goals" onOpen={() => go('goals')} className="xl:col-span-4">
        {monthly.length ? <ul className="space-y-3">{monthly.map(g => <li key={g.id}><div className="flex justify-between gap-2 mb-1"><span className="font-semibold">{g.title}</span><b className="num">{goalProgress(g)}%</b></div><Bar value={goalProgress(g)} /><span className="text-muted text-[12px]">{g.scope} · {g.category}</span></li>)}</ul>
          : <Empty action="Add goal" onAction={() => goals.edit({ scope: 'Monthly' })}>No active goals yet.</Empty>}
      </Card>
      <Card title="Energy Level" onOpen={() => go('wellness')} className="xl:col-span-4">
        <div className="text-center"><div className="font-display text-5xl num">{energy != null ? energy + '%' : '–'}</div><p className="text-muted mb-3">{energy == null ? 'Slide to set how much is in you today.' : energy < 40 ? 'Go gently. One thing is enough.' : energy < 70 ? 'Steady. Pick what matters.' : 'Bright day. Do the big one.'}</p></div>
        <input type="range" min="0" max="100" step="5" value={energy ?? 50} onChange={e => day(t, { energy: Number(e.target.value) })} className="w-full" style={{ accentColor: 'var(--accent)' }} aria-label="Energy level today" />
        <div className="mt-2"><Bars height={110} max={100} name="Energy" data={week.map((d, i) => ({ name: DOW[i], value: data.wellness[d]?.energy || 0 }))} /></div>
      </Card>
      <Card title="Life Balance" onOpen={() => go('analytics')} className="xl:col-span-4">
        <Wheel data={bal} size={270} />
        {!bal.some(b => b.tracked) && <p className="text-muted text-center text-[13px] mt-2">Fills in as you complete goals, tasks and habits.</p>}
      </Card>

      <Card title="Upcoming Events" onOpen={() => go('calendar')} className="xl:col-span-4" action={<AddButton onClick={() => events.edit({ date: t })}>Event</AddButton>}>
        {soon.length ? <ul>{soon.map(e => <li key={e.id + e.on} className="flex gap-3 py-2 border-t" style={{ borderColor: 'var(--line)' }}><b className="w-16 num">{fmt(e.on)}</b><span className="flex-1">{e.title}<span className="text-muted text-[12px]"> · {e.type}</span></span></li>)}</ul>
          : <Empty>No events coming up.</Empty>}
      </Card>
      <Card title="Study Progress" onOpen={() => go('study')} className="xl:col-span-4">
        <div className="flex items-center gap-4"><Ring value={pct(studied / 60, data.study.weeklyHours)} label="of week" />
          <p><b className="font-display text-2xl num">{(studied / 60).toFixed(1)} h</b><br /><span className="text-muted">of your {data.study.weeklyHours} h weekly target</span></p></div>
        {!data.sessions.length && <p className="text-muted text-[13px] mt-3">Run a focus timer or log a session to fill this.</p>}
      </Card>
      <Card title="Money This Month" onOpen={() => go('finance')} className="xl:col-span-4">
        <dl className="grid grid-cols-2 gap-3">{[['Income', m.income], ['Spent', m.spent], ['Budget', m.budget], ['Left to spend', m.budget ? m.remaining : 0]].map(([k, v]) => <div key={k}><dt className="label">{k}</dt><dd className="font-display text-2xl num">{fmtMoney(v, data.currency)}</dd></div>)}</dl>
        {m.budget > 0 && <div className="mt-3"><Bar value={pct(m.spent, m.budget)} /><p className="text-muted text-[12px] mt-1">{pct(m.spent, m.budget)}% of budget used</p></div>}
      </Card>
    </div>
  )
}
