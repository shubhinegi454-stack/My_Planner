import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore, uid } from '../lib/store.jsx'
import { THEMES } from '../lib/themes.js'
import { today } from '../lib/dates.js'
import { FOCUS } from '../lib/stats.js'

const GOALS = [['Become a blogger','Creativity'],['Build a consistent study routine','Education'],['Improve fitness','Fitness'],['Read 24 books','Personal Growth'],['Run a 10K','Fitness'],['Save ₹50,000','Finance'],['Learn a new programming language','Education'],['Improve communication skills','Personal Growth'],['Travel to new places','Travel'],['Build a successful career','Career']]
const HABITS = [['Wake up early','Self-care'],['Drink enough water','Health'],['Exercise','Fitness'],['Read daily','Personal Growth'],['Study consistently','Education'],['Skincare routine','Self-care'],['Journal','Personal Growth'],['Meditation','Health'],['Practice coding','Career'],['Sleep on time','Health']]

function Picker({ options, picked, setPicked, custom = [], setCustom, placeholder }) {
  const [text, setText] = useState('')
  const all = [...options, ...custom]
  const toggle = v => setPicked(picked.includes(v) ? picked.filter(x => x !== v) : [...picked, v])
  const addOwn = e => {
    e.preventDefault(); const v = text.trim(); if (!v) return
    if (!all.includes(v)) setCustom([...custom, v])
    if (!picked.includes(v)) setPicked([...picked, v])
    setText('')
  }
  return (
    <>
      <div className="flex flex-wrap gap-2 justify-center">{all.map(o => <button key={o} className="chip" aria-pressed={picked.includes(o)} onClick={() => toggle(o)}>{o}</button>)}</div>
      {setCustom && <form onSubmit={addOwn} className="flex gap-2 mt-4"><input className="field" value={text} onChange={e => setText(e.target.value)} placeholder={placeholder} aria-label={placeholder} /><button className="btn">Add</button></form>}
    </>
  )
}

export default function Onboarding({ onDone }) {
  const { data, set } = useStore()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [goals, setGoals] = useState([]), [ownGoals, setOwnGoals] = useState([])
  const [habits, setHabits] = useState([]), [ownHabits, setOwnHabits] = useState([])
  const [focus, setFocus] = useState([])
  const titles = ['Choose your style', 'What would make 2027 yours?', 'Small things you want to repeat', 'Where will your energy go?', "Your 2027 journey starts here. Let's make it count."]
  const subs = ['Tap a style and the page changes right away.', 'Pick your goals or write your own.', 'Choose habits or create new ones.', 'Choose your focus areas.', 'Everything can be changed later.']

  const finish = () => {
    const find = (list, t) => list.find(x => x[0] === t)?.[1] || focus[0] || 'Personal Growth'
    set({
      onboarded: true, profile: { name: name.trim() }, focus,
      goals: [...data.goals, ...goals.map(t => ({ id: uid(), title: t, desc: '', scope: 'Yearly', category: find(GOALS, t), due: '2027-12-31', priority: 'Medium', progress: 0, milestones: [], notes: '', done: false, created: today() }))],
      habits: [...data.habits, ...habits.map(t => ({ id: uid(), name: t, category: find(HABITS, t), freq: 'daily', days: [], times: 3, log: {}, created: today() }))],
    })
    onDone()
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <p className="font-display tracking-[.45em] text-xs text-muted mb-4">PROJECT ME</p>
      <div className="glass w-full max-w-2xl p-6 sm:p-9 text-center">
        <div className="flex gap-1.5 justify-center mb-6" aria-label={`Step ${step + 1} of 5`}>{titles.map((_, i) => <span key={i} className="h-1.5 rounded-full transition-all" style={{ width: i === step ? 34 : 14, background: i <= step ? 'var(--accent)' : 'var(--field)' }} />)}</div>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }} transition={{ duration: .3 }}>
            <h1 className="text-3xl sm:text-4xl">{titles[step]}</h1><p className="text-muted mt-2 mb-6">{subs[step]}</p>
            {step === 0 && <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{Object.entries(THEMES).map(([k, t]) =>
              <button key={k} onClick={() => set({ theme: k, pink: '' })} aria-pressed={data.theme === k} className="rounded-2xl p-2 lift" style={{ background: 'var(--field)', border: data.theme === k ? '2px solid var(--accent)' : '2px solid transparent' }}>
                <div className="h-16 rounded-xl mb-2" style={{ background: `radial-gradient(circle at 32% 34%, #fff 2%, ${t.accent} 26%, transparent 60%), linear-gradient(135deg,${t.a},${t.b},${t.deep})` }} />
                <span className="font-semibold text-[13px]">{t.name}</span></button>)}</div>}
            {step === 1 && <Picker options={GOALS.map(g => g[0])} picked={goals} setPicked={setGoals} custom={ownGoals} setCustom={setOwnGoals} placeholder="Or write your own goal" />}
            {step === 2 && <Picker options={HABITS.map(g => g[0])} picked={habits} setPicked={setHabits} custom={ownHabits} setCustom={setOwnHabits} placeholder="Or create your own habit" />}
            {step === 3 && <Picker options={FOCUS} picked={focus} setPicked={setFocus} />}
            {step === 4 && <div className="max-w-sm mx-auto">
              <label className="label block mb-1" htmlFor="nm">What should we call you?</label>
              <input id="nm" className="field text-center" value={name} onChange={e => setName(e.target.value)} placeholder="Your name (optional)" maxLength={30} />
              <p className="mt-4 text-muted">{goals.length} goals · {habits.length} habits · {focus.length} focus areas</p>
            </div>}
          </motion.div>
        </AnimatePresence>
        <div className="flex justify-between mt-8">
          <button className="btn" onClick={() => setStep(step - 1)} style={{ visibility: step ? 'visible' : 'hidden' }}>← Back</button>
          {step < 4 ? <button className="btn btn-primary" onClick={() => setStep(step + 1)}>Continue →</button> : <button className="btn btn-primary" onClick={finish}>Enter My Dashboard</button>}
        </div>
      </div>
    </div>
  )
}
