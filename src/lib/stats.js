import { addDays, today, parse, weekDays, weekStart, monthDays } from './dates.js'

export const FOCUS = ['Career','Education','Health','Fitness','Finance','Relationships','Personal Growth','Travel','Creativity','Self-care']
export const AREAS = ['Career','Health','Life','Creativity','Travel','Personal Growth']
export const areaOf = c => ({ Career:'Career', Education:'Career', Health:'Health', Fitness:'Health', Finance:'Life', Relationships:'Life', 'Self-care':'Life',
  'Personal Growth':'Personal Growth', Travel:'Travel', Creativity:'Creativity' })[c] || 'Life'

export const pct = (a, b) => b ? Math.round(a / b * 100) : 0
export const avg = a => a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length) : 0
export const sum = (a, f) => a.reduce((s, x) => s + (Number(f(x)) || 0), 0)

export const scheduled = (h, date) => h.freq === 'days' ? (h.days || []).includes(parse(date).getDay()) : true
const startOf = h => { const first = Object.keys(h.log || {}).filter(k => h.log[k]).sort()[0]; return first && first < h.created ? first : h.created }
export const weekCount = (h, date) => weekDays(date).filter(d => h.log?.[d]).length

export function streak(h) {
  const t = today()
  if (h.freq === 'weekly') {
    const goal = h.times || 1
    let n = weekCount(h, t) >= goal ? 1 : 0, w = addDays(weekStart(t), -7)
    while (weekCount(h, w) >= goal) { n++; w = addDays(w, -7) }
    return n
  }
  if (!Object.values(h.log || {}).some(Boolean)) return 0
  let n = 0, d = h.log?.[t] ? t : addDays(t, -1)
  const first = startOf(h)
  while (d >= first) {
    if (scheduled(h, d)) { if (h.log?.[d]) n++; else break } else if (h.log?.[d]) n++
    d = addDays(d, -1)
  }
  return n
}
export const streakUnit = h => h.freq === 'weekly' ? 'wk' : 'day'

// done / due over a list of dates, only counting days since the habit began and up to today
export function habitRate(h, dates) {
  const t = today(), from = startOf(h)
  const range = dates.filter(d => d >= from && d <= t)
  if (!range.length) return { done: 0, due: 0, missed: 0 }
  if (h.freq === 'weekly') {
    const done = range.filter(d => h.log?.[d]).length
    const due = Math.max(1, Math.round(range.length / 7 * (h.times || 1)))
    return { done: Math.min(done, due), due, missed: range.length >= 7 ? Math.max(0, due - done) : 0 }
  }
  const due = range.filter(d => scheduled(h, d))
  const done = due.filter(d => h.log?.[d]).length
  return { done, due: due.length, missed: due.filter(d => d < t && !h.log?.[d]).length }
}
export function habitsRate(habits, dates) {
  const r = habits.map(h => habitRate(h, dates))
  return pct(sum(r, x => x.done), sum(r, x => x.due))
}
export const goalProgress = g => g.done ? 100 : g.milestones?.length ? pct(g.milestones.filter(m => m.done).length, g.milestones.length) : Number(g.progress) || 0

export function balance(data) {
  const t = today()
  const last30 = Array.from({ length: 30 }, (_, i) => addDays(t, -i))
  return AREAS.map(area => {
    const parts = []
    const goals = data.goals.filter(g => areaOf(g.category) === area)
    if (goals.length) parts.push(avg(goals.map(goalProgress)))
    const tasks = data.tasks.filter(x => areaOf(x.category) === area && x.date && x.date <= t)
    if (tasks.length) parts.push(pct(tasks.filter(x => x.done).length, tasks.length))
    const rates = data.habits.filter(h => areaOf(h.category) === area).map(h => habitRate(h, last30)).filter(r => r.due)
    if (rates.length) parts.push(pct(sum(rates, r => r.done), sum(rates, r => r.due)))
    return { area, value: avg(parts), tracked: parts.length > 0 }
  })
}

export function dayScore(data, d) {
  const tasks = data.tasks.filter(x => x.date === d)
  const habits = data.habits.filter(h => h.freq !== 'weekly' && scheduled(h, d) && startOf(h) <= d)
  const done = tasks.filter(x => x.done).length + habits.filter(h => h.log?.[d]).length
  const total = tasks.length + habits.length
  return { done, total, score: pct(done, total) }
}
export const studyMinutes = (data, dates) => sum(data.sessions.filter(s => dates.includes(s.date)), s => s.minutes)
export function money(data, key) {
  const tx = data.tx.filter(x => x.date.startsWith(key))
  const income = sum(tx.filter(x => x.type === 'income'), x => x.amount)
  const spent = sum(tx.filter(x => x.type === 'expense'), x => x.amount)
  const budget = Number(data.budgets[key]) || 0
  return { tx, income, spent, budget, remaining: budget - spent }
}
export const fmtMoney = (n, cur) => new Intl.NumberFormat(cur === 'INR' ? 'en-IN' : 'en-US', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n || 0)
export const monthScores = (data, key) => {
  const days = monthDays(key).filter(d => d <= today()).map(d => dayScore(data, d)).filter(x => x.total)
  return { score: pct(sum(days, x => x.done), sum(days, x => x.total)), done: sum(days, x => x.done) }
}
