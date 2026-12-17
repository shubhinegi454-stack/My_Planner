export const pad = n => String(n).padStart(2, '0')
export const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1) }
export const today = () => iso(new Date())
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d) }
export const weekStart = s => addDays(s, -((parse(s).getDay() + 6) % 7))
export const weekDays = s => Array.from({ length: 7 }, (_, i) => addDays(weekStart(s), i))
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5)
export const fmt = (s, o = { day: 'numeric', month: 'short' }) => parse(s).toLocaleDateString('en-GB', o)
export const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
export const DOW = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
export const monthKey = s => s.slice(0, 7)
export const monthDays = key => { const [y, m] = key.split('-').map(Number); return Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => `${key}-${pad(i + 1)}`) }
export const year2027Progress = () => {
  const s = new Date(2027, 0, 1), e = new Date(2028, 0, 1), n = new Date()
  return { pct: Math.min(100, Math.max(0, (n - s) / (e - s) * 100)), untilStart: n < s ? daysBetween(today(), '2027-01-01') : 0,
    left: n < s ? 365 : Math.max(0, daysBetween(today(), '2028-01-01')) }
}
