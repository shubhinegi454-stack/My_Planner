import React from 'react'
import { useStore } from '../lib/store.jsx'
import { Card, PageHead, Stat, Bar, Ring } from '../components/ui.jsx'
import { Bars, Waves, Wheel, Heatmap } from '../components/charts.jsx'
import { today, addDays, weekDays, weekStart, DOW, MONTHS, monthDays, year2027Progress, fmt } from '../lib/dates.js'
import { pct, avg, sum, balance, dayScore, goalProgress, streak, habitsRate, fmtMoney, monthScores } from '../lib/stats.js'

export default function Analytics() {
  const { data } = useStore()
  const t = today()
  // Everything from setup through the end of 2027 counts.
  const inYear = d => d && d <= '2027-12-31'
  const tasksDone = data.tasks.filter(x => x.done && inYear(x.doneAt || x.date)).length
  const habitDays = data.habits.flatMap(h => Object.keys(h.log || {}).filter(d => h.log[d] && inYear(d)))
  const scored = Array.from({ length: 366 }, (_, i) => addDays(t, -i)).map(d => dayScore(data, d)).filter(x => x.total)
  const overall = pct(sum(scored, x => x.done), sum(scored, x => x.total))
  const doneByDow = DOW.map(() => 0)
  const tally = d => { if (inYear(d)) doneByDow[(new Date(d + 'T00:00').getDay() + 6) % 7]++ }
  data.tasks.filter(x => x.done).forEach(x => tally(x.doneAt || x.date)); habitDays.forEach(tally)
  const best = Math.max(...doneByDow) ? DOW[doneByDow.indexOf(Math.max(...doneByDow))] : '–'
  const study = sum(data.sessions.filter(s => inYear(s.date)), s => s.minutes) / 60
  const saved = sum(data.savings, s => s.saved)
  const net = sum(data.tx.filter(x => inYear(x.date)), x => x.type === 'income' ? Number(x.amount) : -x.amount)
  const bal = balance(data)
  const week = weekDays(t)
  const months = [...(t < '2027-01-01' ? [t.slice(0, 7)] : []), ...MONTHS.map((_, i) => `2027-${String(i + 1).padStart(2, '0')}`)]
  const mName = k => MONTHS[Number(k.slice(5)) - 1].slice(0, 3) + (k < '2027' ? " '26" : '')
  const habitMonth = months.map(k => ({ name: mName(k), value: k <= t.slice(0, 7) ? habitsRate(data.habits, monthDays(k)) : null }))
  const energy = Array.from({ length: 30 }, (_, i) => addDays(t, i - 29)).map(d => ({ name: fmt(d), value: data.wellness[d]?.energy ?? null }))
  const cur = monthScores(data, t.slice(0, 7)), prevKey = addDays(t.slice(0, 7) + '-01', -1).slice(0, 7), prev = monthScores(data, prevKey)
  const heat = Array.from({ length: 53 * 7 }, (_, i) => addDays(weekStart(t < '2027-01-01' ? '2027-01-01' : '2027-01-01'), i)).filter(d => d.startsWith('2027'))
  const yp = year2027Progress()
  return (
    <>
      <PageHead title="Your 2027 in numbers" sub="Built only from what you record. Days before 2027 count as your head start." />
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 mb-4">
        <Stat value={tasksDone} label="Tasks completed" /><Stat value={habitDays.length} label="Habits completed" /><Stat value={overall + '%'} label="Overall productivity" />
        <Stat value={avg(data.goals.map(goalProgress)) + '%'} label="Goal completion" /><Stat value={study.toFixed(1) + ' h'} label="Study hours" />
        <Stat value={data.books.filter(b => inYear(b.finished)).length} label="Books read" /><Stat value={fmtMoney(saved, data.currency)} label={`Saved (income minus spending ${fmtMoney(net, data.currency)})`} />
        <Stat value={data.workouts.filter(w => inYear(w.date)).length} label="Workout sessions" /><Stat value={best} label="Best productivity day" /><Stat value={Math.max(0, ...data.habits.map(streak))} label="Current habit streak" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2 items-start">
        <Card title="Life balance" className="lg:row-span-2"><Wheel data={bal} size={460} />
          <ul className="mt-4 space-y-2">{bal.map(b => <li key={b.area}><div className="flex justify-between"><span>{b.area}</span><b className="num">{b.tracked ? b.value + '%' : 'Not tracked yet'}</b></div><Bar value={b.value} /></li>)}</ul>
          <p className="text-muted text-[12px] mt-3">Each area averages goal progress, tasks due and the last 30 days of habits in its categories.</p>
        </Card>
        <Card title="Weekly productivity"><Bars data={week.map((d, i) => ({ name: DOW[i], value: d <= t ? dayScore(data, d).score : 0 }))} max={100} name="Completed" /></Card>
        <Card title="Monthly habit consistency"><Waves data={habitMonth} max={100} name="Consistency" /></Card>
        <Card title="Goal completion">{data.goals.length ? <Bars max={100} name="Progress" data={data.goals.slice(0, 12).map(g => ({ name: g.title.length > 11 ? g.title.slice(0, 10) + '…' : g.title, value: goalProgress(g) }))} /> : <p className="text-muted">Set a goal to see it here.</p>}</Card>
        <Card title="Energy, last 30 days">{energy.some(e => e.value != null) ? <Waves data={energy} max={100} name="Energy" /> : <p className="text-muted">Set your energy on the Overview to draw this line.</p>}</Card>
        <Card title="Month against month">
          <div className="flex justify-around">{[[prevKey, prev], [t.slice(0, 7), cur]].map(([k, v]) => <div key={k} className="text-center"><Ring value={v.score} /><div className="font-semibold mt-1">{MONTHS[Number(k.slice(5)) - 1]}</div><div className="text-muted text-[12px]">{v.done} things done</div></div>)}</div>
        </Card>
        <Card title="Year progress"><p className="mb-2">{yp.untilStart ? `2027 begins in ${yp.untilStart} days.` : `${yp.pct.toFixed(1)}% of 2027 has passed.`}</p><Bar value={yp.pct} />
          <p className="label mt-4 mb-1">Every day of 2027</p><Heatmap days={heat} level={d => dayScore(data, d).score} title={d => `${fmt(d)}: ${dayScore(data, d).score}% completed`} /></Card>
      </div>
    </>
  )
}
