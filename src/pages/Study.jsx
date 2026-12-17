import React, { useEffect, useState } from 'react'
import { Play, Pause, RotateCcw, Sun, CalendarDays, Hourglass, GraduationCap } from 'lucide-react'
import { useStore } from '../lib/store.jsx'
import { Card, PageHead, Stat, Bar, Ring, Empty, Tabs, Tick, useUI } from '../components/ui.jsx'
import ListCard from '../components/list.jsx'
import { Bars, Donut, Waves } from '../components/charts.jsx'
import { elapsed } from '../lib/timer.js'
import { today, weekDays, addDays, DOW, fmt, daysBetween, pad } from '../lib/dates.js'
import { studyMinutes, sum, pct } from '../lib/stats.js'

const hrs = m => (m / 60).toFixed(1)
function Timer() {
  const { data, set, add } = useStore()
  const { toast } = useUI()
  const st = data.study
  const tm = data.timer || { mode: 'Focus', since: 0, acc: 0, work: st.work, brk: st.brk, subjectId: '' }
  const [, tick] = useState(0)
  useEffect(() => { if (!tm.since) return; const i = setInterval(() => tick(n => n + 1), 500); return () => clearInterval(i) }, [tm.since])
  const put = p => set({ timer: { ...tm, ...p } })
  const idle = !tm.since && !tm.acc
  const work = idle ? st.work : tm.work, brk = idle ? st.brk : tm.brk
  const total = (tm.mode === 'Focus' ? work : brk) * 60
  const secs = Math.floor(elapsed(tm) / 1000)
  const show = tm.mode === 'Stopwatch' ? secs : Math.max(0, total - secs)
  const stopSave = () => {
    const minutes = Math.round(secs / 60)
    if (minutes < 1) return toast('Study for at least a minute before saving.')
    add('sessions', { date: today(), subjectId: tm.subjectId, minutes, topic: 'Timed session', completed: '', revise: '' }); put({ since: 0, acc: 0 }); toast(`${minutes} minutes logged`)
  }
  const setLen = (k, v) => set(d => ({ study: { ...d.study, [k]: Math.min(180, Math.max(1, Number(v) || 1)) } }))
  return (
    <Card title="Focus timer" className="hero text-center lg:col-span-3">
      <div className="flex justify-center"><Tabs items={['Focus', 'Break', 'Stopwatch']} value={tm.mode} onChange={mode => put({ mode, since: 0, acc: 0 })} /></div>
      <div className="relative mx-auto my-3 w-full max-w-[300px] aspect-square">
        <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90" aria-hidden="true" style={{ overflow: 'visible' }}>
          <defs><linearGradient id="focusring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffd1e4" /><stop offset=".5" stopColor="#ff3f95" /><stop offset="1" stopColor="#c0249c" /></linearGradient></defs>
          <circle cx="100" cy="100" r="88" fill="none" stroke="var(--field)" strokeWidth="12" />
          <circle cx="100" cy="100" r="88" fill="none" stroke="url(#focusring)" strokeWidth="12" strokeLinecap="round" pathLength="100" strokeDasharray="100"
            strokeDashoffset={100 - (tm.mode === 'Stopwatch' ? (secs % 60) / 60 * 100 : Math.min(100, pct(secs, total)))} style={{ transition: 'stroke-dashoffset .5s linear', opacity: secs ? 1 : 0, filter: 'drop-shadow(0 0 8px #ff4d9d)' }} />
        </svg>
        <div className="absolute inset-0 grid place-content-center">
          <div className="num text-5xl sm:text-6xl" role="timer">{pad(Math.floor(show / 60))}:{pad(show % 60)}</div>
          <div className="text-muted text-[13px]">{tm.mode}{tm.since ? ' in progress' : tm.acc ? ' paused' : ' ready'}</div>
        </div>
      </div>
      <select className="field mt-3" value={tm.subjectId} onChange={e => put({ subjectId: e.target.value })} aria-label="Subject for this session"><option value="">No subject</option>{data.subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      <div className="flex justify-center gap-2 mt-3 flex-wrap">
        {tm.since ? <button className="btn btn-primary" onClick={() => put({ since: 0, acc: elapsed(tm) })}><Pause size={15} />Pause</button>
          : <button className="btn btn-primary" onClick={() => put({ since: Date.now(), work, brk })}><Play size={15} />Start</button>}
        <button className="btn" onClick={() => put({ since: 0, acc: 0 })}><RotateCcw size={15} />Reset</button>
        {tm.mode === 'Stopwatch' && <button className="btn" onClick={stopSave}>Stop and log</button>}
      </div>
      <div className="grid grid-cols-2 gap-2 mt-3 text-left">
        <label><span className="label">Focus min</span><input type="number" min="1" max="180" className="field" value={st.work} onChange={e => setLen('work', e.target.value)} /></label>
        <label><span className="label">Break min</span><input type="number" min="1" max="180" className="field" value={st.brk} onChange={e => setLen('brk', e.target.value)} /></label>
      </div>
      <p className="text-muted text-[12px] mt-2">Finished focus blocks are logged automatically. New lengths apply after a reset.</p>
    </Card>
  )
}

export default function Study() {
  const { data, set, update } = useStore()
  const t = today(), week = weekDays(t)
  const subj = id => data.subjects.find(s => s.id === id)?.name || 'General'
  const subOpts = [['', 'General'], ...data.subjects.map(s => [s.id, s.name])]
  const wk = studyMinutes(data, week), td = studyMinutes(data, [t])
  const nextExam = data.exams.filter(e => e.date >= t).sort((a, b) => a.date.localeCompare(b.date))[0]
  const bySub = [...data.subjects.map(s => ({ name: s.name, id: s.id })), { name: 'General', id: '' }]
    .map(s => ({ name: s.name, value: sum(data.sessions.filter(x => (data.subjects.some(q => q.id === x.subjectId) ? x.subjectId : '') === s.id), x => x.minutes) })).filter(x => x.value)
  const last14 = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13))
  const setStudy = (k, v) => set(d => ({ study: { ...d.study, [k]: Math.max(0, Number(v) || 0) } }))
  const progressRow = (k, it, sub) => <><b>{it.title || it.name}</b><div className="text-muted text-[12px]">{sub}</div><div className="flex items-center gap-2 mt-1"><div className="flex-1"><Bar value={it.progress || 0} /></div>
    <input type="range" min="0" max="100" step="5" value={it.progress || 0} aria-label={`Progress for ${it.title || it.name}`} style={{ accentColor: 'var(--accent)', width: 90 }} onChange={e => update(k, it.id, { progress: Number(e.target.value) })} /><span className="num text-[12px] w-9">{it.progress || 0}%</span></div></>
  const pf = [{ name: 'progress', label: 'Progress %', type: 'number', min: 0, max: 100, default: 0 }]
  return (
    <>
      <PageHead title="Study Planner" sub="Career and learning, one focused hour at a time" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <Stat icon={Sun} tone={['#e8418a', '#a8155c']} value={hrs(td) + ' h'} label={`Today, target ${data.study.dailyMin} min`} />
        <Stat icon={CalendarDays} tone={['#b84aa8', '#71257f']} value={hrs(wk) + ' h'} label="This week" />
        <Stat icon={Hourglass} tone={['#8d5bc4', '#553086']} value={hrs(sum(data.sessions, s => s.minutes)) + ' h'} label="All time" />
        <Stat icon={GraduationCap} tone={['#c4607c', '#8a2d52']} value={nextExam ? daysBetween(t, nextExam.date) + ' d' : '–'} label={nextExam ? `until ${nextExam.title}` : 'No exam scheduled'} />
      </div>
      <div className="grid gap-4 lg:grid-cols-5 items-start mb-4">
        <Timer />
        <div className="grid gap-4 min-w-0 lg:col-span-2">
        <Card title="Targets">
          <div className="flex flex-wrap justify-around gap-3 mb-3">
            <div className="text-center"><Ring size={120} stroke={11} value={pct(td, data.study.dailyMin)} label="daily" /><div className="text-muted text-[12px] mt-1">{td} of {data.study.dailyMin} min</div></div>
            <div className="text-center"><Ring size={120} stroke={11} value={pct(wk / 60, data.study.weeklyHours)} label="weekly" /><div className="text-muted text-[12px] mt-1">{hrs(wk)} of {data.study.weeklyHours} h</div></div>
          </div>
          <div className="grid grid-cols-2 gap-2"><label><span className="label">Daily minutes</span><input type="number" min="0" className="field" value={data.study.dailyMin} onChange={e => setStudy('dailyMin', e.target.value)} /></label>
            <label><span className="label">Weekly hours</span><input type="number" min="0" className="field" value={data.study.weeklyHours} onChange={e => setStudy('weeklyHours', e.target.value)} /></label></div>
        </Card>
        <Card title="Study hours, last 14 days">{studyMinutes(data, last14) ? <>
          <Waves unit=" h" name="Studied" data={last14.map(d => ({ name: fmt(d, { day: 'numeric' }), value: Number(hrs(studyMinutes(data, [d]))) }))} />
          <p className="label mt-2">This week</p><Bars height={110} unit=" h" name="Studied" data={week.map((d, i) => ({ name: DOW[i], value: Number(hrs(studyMinutes(data, [d]))) }))} />
        </> : <Empty>Your study chart blooms here after your first session. Start the timer to begin.</Empty>}</Card>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3 items-start">
        <ListCard title="Session log" k="sessions" noun="session" addLabel="Log" empty="Log what you studied, or run the timer."
          sort={(a, b) => b.date.localeCompare(a.date)} initial={{ date: t }}
          fields={[{ name: 'topic', label: 'What you studied', required: true }, { name: 'subjectId', label: 'Subject', type: 'select', options: subOpts, half: true }, { name: 'date', label: 'Date', type: 'date', required: true, half: true },
            { name: 'minutes', label: 'Minutes', type: 'number', min: 1, default: 30, required: true }, { name: 'completed', label: 'What you completed', type: 'textarea', rows: 2 }, { name: 'revise', label: 'What needs revision', type: 'textarea', rows: 2 }]}
          render={s => <><b>{s.topic}</b><div className="text-muted text-[12px]">{fmt(s.date)} · {subj(s.subjectId)} · {s.minutes} min</div>{s.completed && <div className="text-[13px]">Done: {s.completed}</div>}{s.revise && <div className="text-[13px] text-accent">Revise: {s.revise}</div>}</>} />
        <Card title="Time by subject">{bySub.length ? <Donut data={bySub} format={v => hrs(v) + ' h'} /> : <p className="text-muted">Appears after your first session.</p>}</Card>
        <ListCard title="Subjects" k="subjects" noun="subject" empty="Add the subjects you're studying." fields={[{ name: 'name', label: 'Subject name', required: true }]} render={s => <><b>{s.name}</b><div className="text-muted text-[12px]">{hrs(sum(data.sessions.filter(x => x.subjectId === s.id), x => x.minutes))} h studied</div></>} />
        <ListCard title="Timetable" k="timetable" noun="study slot" empty="Plan your weekly study slots." sort={(a, b) => ((a.day + 6) % 7) - ((b.day + 6) % 7) || a.start.localeCompare(b.start)}
          fields={[{ name: 'subjectId', label: 'Subject', type: 'select', options: subOpts }, { name: 'day', label: 'Day', type: 'select', numeric: true, default: 1, options: DOW.map((d, i) => [(i + 1) % 7, d]) }, { name: 'start', label: 'Start time', type: 'time', required: true, half: true }, { name: 'end', label: 'End time', type: 'time', required: true, half: true }]}
          render={s => <><b>{DOW[(s.day + 6) % 7]} {s.start}–{s.end}</b><div className="text-muted text-[12px]">{subj(s.subjectId)}</div></>} />
        <ListCard title="Assignments" k="assignments" noun="assignment" empty="No assignments due." sort={(a, b) => !!a.done - !!b.done || (a.due || '9').localeCompare(b.due || '9')}
          fields={[{ name: 'title', label: 'Title', required: true }, { name: 'subjectId', label: 'Subject', type: 'select', options: subOpts, half: true }, { name: 'due', label: 'Due date', type: 'date', half: true }]}
          render={a => <div className="flex gap-2"><Tick on={a.done} label={a.title} onClick={() => update('assignments', a.id, { done: !a.done })} /><div><b className={a.done ? 'line-through opacity-60' : ''}>{a.title}</b><div className="text-muted text-[12px]">{subj(a.subjectId)}{a.due && ' · due ' + fmt(a.due)}</div></div></div>} />
        <ListCard title="Exam countdown" k="exams" noun="exam" empty="Add an exam to start the countdown." sort={(a, b) => a.date.localeCompare(b.date)}
          fields={[{ name: 'title', label: 'Exam', required: true }, { name: 'date', label: 'Date', type: 'date', required: true }]}
          render={e => { const n = daysBetween(t, e.date); return <><b>{e.title}</b><div className="text-muted text-[12px]">{fmt(e.date)} · {n > 0 ? `${n} days to go` : n === 0 ? 'today' : 'past'}</div></> }} />
        <ListCard title="Projects" k="projects" noun="project" empty="Track a project from idea to done." fields={[{ name: 'title', label: 'Project', required: true }, { name: 'due', label: 'Target date', type: 'date' }, ...pf]} render={p => progressRow('projects', p, p.due ? 'Target ' + fmt(p.due) : '')} />
        <ListCard title="Skills" k="skills" noun="skill" empty="Which skills are you growing?" fields={[{ name: 'name', label: 'Skill', required: true }, ...pf]} render={p => progressRow('skills', p, '')} />
        <ListCard title="Courses and certificates" k="courses" noun="course" empty="Add a course or certification." fields={[{ name: 'title', label: 'Name', required: true }, { name: 'kind', label: 'Type', type: 'select', options: ['Course', 'Certification'], half: true }, { name: 'provider', label: 'Provider', half: true }, ...pf]} render={p => progressRow('courses', p, [p.kind, p.provider].filter(Boolean).join(' · '))} />
        <ListCard title="Reading list" k="books" noun="book" empty="Add a book. Finished ones count toward your year."
          fields={[{ name: 'title', label: 'Book', required: true }, { name: 'author', label: 'Author' }]}
          render={b => <div className="flex gap-2"><Tick on={b.finished} label={`Finished ${b.title}`} onClick={() => update('books', b.id, { finished: b.finished ? '' : t })} /><div><b>{b.title}</b><div className="text-muted text-[12px]">{b.author}{b.finished && ' · finished ' + fmt(b.finished)}</div></div></div>} />
      </div>
    </>
  )
}
