import React, { useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { Card, PageHead, Stat, Bar, useUI } from '../components/ui.jsx'
import ListCard from '../components/list.jsx'
import { Bars, Donut } from '../components/charts.jsx'
import { today, fmt, MONTHS, pad } from '../lib/dates.js'
import { money, fmtMoney, sum, pct } from '../lib/stats.js'

export const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'AUD', 'CAD', 'JPY']
const CATS = ['Food', 'Shopping', 'Education', 'Travel', 'Entertainment', 'Transport', 'Personal Care', 'Other']
export default function Finance() {
  const { data, set, update } = useStore()
  const { form, toast } = useUI()
  const [month, setMonth] = useState(today().slice(0, 7))
  const f = v => fmtMoney(v, data.currency)
  const m = money(data, month)
  const months = [...new Set([today().slice(0, 7), ...Array.from({ length: 12 }, (_, i) => `2027-${pad(i + 1)}`), ...data.tx.map(x => x.date.slice(0, 7))])].sort()
  const label = k => `${MONTHS[Number(k.slice(5)) - 1]} ${k.slice(0, 4)}`
  const byCat = CATS.map(c => ({ name: c, value: sum(m.tx.filter(x => x.type === 'expense' && x.category === c), x => x.amount) })).filter(x => x.value)
  const idx = months.indexOf(month), span = months.slice(Math.max(0, idx - 5), idx + 1)
  const contribute = g => form({ title: `Add to ${g.name}`, fields: [{ name: 'amount', label: 'Amount (use a minus sign to take out)', type: 'number', required: true }], onSubmit: v => { update('savings', g.id, { saved: Math.max(0, (Number(g.saved) || 0) + v.amount) }); toast('Savings updated') } })
  return (
    <>
      <PageHead title="Finance Tracker" sub="Know where it goes">
        <select className="field !w-auto" value={month} onChange={e => setMonth(e.target.value)} aria-label="Month">{months.map(k => <option key={k} value={k}>{label(k)}</option>)}</select>
        <select className="field !w-auto" value={data.currency} onChange={e => set({ currency: e.target.value })} aria-label="Currency">{CURRENCIES.map(c => <option key={c}>{c}</option>)}</select>
      </PageHead>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <Stat value={f(m.income)} label="Income" /><Stat value={f(m.spent)} label="Expenses" />
        <Stat value={m.budget ? f(m.remaining) : '–'} label={m.remaining < 0 && m.budget ? 'Over budget' : 'Remaining budget'} />
        <Stat value={f(sum(data.savings, s => s.saved))} label="In savings goals" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2 items-start">
        <Card title={`Budget for ${label(month)}`}>
          <input type="number" min="0" className="field" placeholder="Set a monthly budget" aria-label="Monthly budget" value={data.budgets[month] ?? ''} onChange={e => set(d => ({ budgets: { ...d.budgets, [month]: e.target.value } }))} />
          {m.budget > 0 && <div className="mt-3"><Bar value={pct(m.spent, m.budget)} /><p className="text-muted text-[13px] mt-1">{pct(m.spent, m.budget)}% used · {m.remaining >= 0 ? f(m.remaining) + ' left' : f(-m.remaining) + ' over'}</p></div>}
          <p className="label mt-4 mb-1">Spending, last {span.length} months</p>
          <Bars unit="" name="Spent" data={span.map(k => ({ name: MONTHS[Number(k.slice(5)) - 1].slice(0, 3), value: money(data, k).spent }))} />
        </Card>
        <Card title="Where it went">{byCat.length ? <Donut data={byCat} format={f} height={220} /> : <p className="text-muted">Add an expense to see the breakdown.</p>}</Card>
        <ListCard title="Transactions" k="tx" noun="transaction" empty="No transactions this month." filter={x => x.date.startsWith(month)} sort={(a, b) => b.date.localeCompare(a.date)}
          initial={{ date: month === today().slice(0, 7) ? today() : month + '-01' }}
          fields={[{ name: 'type', label: 'Type', type: 'select', options: [['expense', 'Expense'], ['income', 'Income']], half: true }, { name: 'amount', label: 'Amount', type: 'number', min: 0, required: true, half: true },
            { name: 'category', label: 'Category (expenses)', type: 'select', options: CATS, half: true }, { name: 'date', label: 'Date', type: 'date', required: true, half: true }, { name: 'note', label: 'Note' }]}
          render={x => <div className="flex justify-between gap-2"><div className="min-w-0"><b>{x.note || (x.type === 'income' ? 'Income' : x.category)}</b><div className="text-muted text-[12px]">{fmt(x.date)} · {x.type === 'income' ? 'Income' : x.category}</div></div><b className="num" style={{ color: x.type === 'income' ? '#3f8a75' : 'var(--ink)' }}>{x.type === 'income' ? '+' : '−'}{f(x.amount)}</b></div>} />
        <ListCard title="Savings goals" k="savings" noun="savings goal" empty="What are you saving for?"
          fields={[{ name: 'name', label: 'Saving for', required: true }, { name: 'target', label: 'Target amount', type: 'number', min: 1, required: true, half: true }, { name: 'saved', label: 'Saved so far', type: 'number', min: 0, default: 0, half: true }]}
          render={g => <><div className="flex justify-between gap-2"><b>{g.name}</b><span className="num">{f(g.saved)} / {f(g.target)}</span></div><div className="my-1.5"><Bar value={pct(g.saved, g.target)} /></div><button className="btn !py-1" onClick={() => contribute(g)}>Add money</button></>} />
      </div>
    </>
  )
}
