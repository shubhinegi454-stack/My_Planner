import React, { useRef } from 'react'
import { Download, Upload, Sun, Moon } from 'lucide-react'
import { useStore, blank, KEY } from '../lib/store.jsx'
import { Card, PageHead, Tick, useUI } from '../components/ui.jsx'
import { THEMES, PINKS, FONTS } from '../lib/themes.js'
import { saveFile } from '../lib/export.js'
import { getImage, putImage, clearImages } from '../lib/images.js'
import { today } from '../lib/dates.js'
import { FOCUS } from '../lib/stats.js'
import { CURRENCIES } from './Finance.jsx'

export default function Prefs({ replay }) {
  const { data, set } = useStore()
  const { toast, confirm } = useUI()
  const file = useRef(null)
  const backup = async () => {
    const images = {}
    for (const v of data.vision) if (v.img) images[v.img] = await getImage(v.img)
    return JSON.stringify({ app: 'project-me', data, images })
  }
  const exportAll = async () => toast(await saveFile(`project-me-backup-${today()}.json`, await backup()) ? 'Backup saved' : 'The file was not saved. Use Copy backup instead.')
  const copy = async () => { try { await navigator.clipboard.writeText(await backup()); toast('Backup copied. Paste it into a text file.') } catch { toast('Copying was blocked. Use Save backup file.') } }
  const restore = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return
    try {
      const j = JSON.parse(await f.text())
      const b = blank()
      if (j.app !== 'project-me' || !Object.keys(b).every(k => !Array.isArray(b[k]) || j.data[k] === undefined || Array.isArray(j.data[k]))) throw 0
      confirm('Restore this backup?', 'It replaces everything in the planner now.', async () => {
        for (const [id, src] of Object.entries(j.images || {})) if (src) await putImage(id, src)
        set({ ...b, ...j.data }); toast('Backup restored')
      }, 'Restore')
    } catch { toast('That is not a Project Me backup file.') }
  }
  const reset = () => confirm('Reset the whole planner?', 'Every task, habit, goal, entry and picture is erased. Save a backup first if you might want them.', async () => {
    await clearImages(); try { localStorage.removeItem(KEY) } catch {}; set(blank()); location.hash = ''
  }, 'Erase everything')
  const profile = p => set(d => ({ profile: { ...d.profile, ...p } }))
  const notify = p => set(d => ({ notify: { ...d.notify, ...p } }))
  const toggle = (k, label) => <div className="flex items-center gap-3 py-1.5"><Tick on={data.notify[k]} label={label} onClick={() => notify({ [k]: !data.notify[k] })} />{label}</div>
  return (
    <>
      <PageHead title="Settings" sub="Make it yours" />
      <div className="grid gap-4 lg:grid-cols-2 items-start">
        <Card title="Theme">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{Object.entries(THEMES).map(([k, t]) => <button key={k} onClick={() => set({ theme: k, pink: '' })} aria-pressed={data.theme === k} className="rounded-2xl p-2 lift" style={{ background: 'var(--field)', border: data.theme === k ? '2px solid var(--accent)' : '2px solid transparent' }}><div className="h-10 rounded-xl mb-1" style={{ background: `linear-gradient(135deg,${t.a},${t.b},${t.accent},${t.deep})` }} /><span className="text-[12px] font-semibold">{t.name}</span></button>)}</div>
          <p className="label mt-4 mb-2">Accent shade</p>
          <div className="flex flex-wrap gap-2 items-center">{PINKS.map(p => <button key={p} onClick={() => set({ pink: p })} aria-label={`Accent ${p}`} aria-pressed={data.pink === p} className="w-8 h-8 rounded-full" style={{ background: p, boxShadow: data.pink === p ? '0 0 0 3px var(--ink)' : 'none' }} />)}
            <input type="color" value={data.pink || THEMES[data.theme].accent} onChange={e => set({ pink: e.target.value })} aria-label="Custom accent colour" className="w-9 h-9 rounded-full bg-transparent" /><button className="btn" onClick={() => set({ pink: '' })}>Theme default</button></div>
          <p className="label mt-4 mb-2">Appearance</p>
          <div className="flex gap-2">{[['light', 'Light', Sun], ['dark', 'Dark', Moon]].map(([k, l, I]) => <button key={k} className="chip flex items-center gap-1.5" aria-pressed={data.mode === k} onClick={() => set({ mode: k })}><I size={15} />{l}</button>)}</div>
          <p className="label mt-4 mb-2">Font</p>
          <div className="flex flex-wrap gap-2">{Object.entries(FONTS).map(([k, f]) => <button key={k} className="chip" aria-pressed={data.font === k} style={{ fontFamily: f.display }} onClick={() => set({ font: k })}>{f.name}</button>)}</div>
        </Card>
        <div className="space-y-4">
          <Card title="Profile">
            <label className="block"><span className="label">Name</span><input className="field" value={data.profile.name} maxLength={30} onChange={e => profile({ name: e.target.value })} placeholder="Your name" /></label>
            <p className="label mt-3 mb-1">Focus areas</p>
            <div className="flex flex-wrap gap-1.5">{FOCUS.map(f => <button key={f} className="chip" aria-pressed={data.focus.includes(f)} onClick={() => set({ focus: data.focus.includes(f) ? data.focus.filter(x => x !== f) : [...data.focus, f] })}>{f}</button>)}</div>
            <label className="block mt-3"><span className="label">Currency</span><select className="field" value={data.currency} onChange={e => set({ currency: e.target.value })}>{CURRENCIES.map(c => <option key={c}>{c}</option>)}</select></label>
            <p className="text-muted text-[12px] mt-1">Changing currency changes the symbol. Amounts are not converted.</p>
            <button className="btn mt-3" onClick={replay}>Replay the entrance</button>
          </Card>
          <Card title="Notifications">
            {toggle('enabled', 'Show reminders')}{toggle('tasks', 'Task reminders and deadlines')}{toggle('events', 'Calendar reminders')}
            <label className="block mt-2"><span className="label">Daily habit nudge at</span><input type="time" className="field" value={data.notify.habitTime} onChange={e => notify({ habitTime: e.target.value })} /></label>
            <p className="text-muted text-[12px] mt-2">Reminders appear inside the planner while it is open. They do not reach a closed browser or your phone's lock screen.</p>
          </Card>
          <Card title="Your data">
            <p className="text-muted text-[13px] mb-3">Everything is stored in this browser on this device. Save a backup now and then, and use it to move to another device.</p>
            <div className="flex flex-wrap gap-2"><button className="btn btn-primary" onClick={exportAll}><Download size={15} />Save backup file</button><button className="btn" onClick={copy}>Copy backup</button>
              <button className="btn" onClick={() => file.current.click()}><Upload size={15} />Restore backup</button><input ref={file} type="file" accept="application/json,.json" hidden onChange={restore} />
              <button className="btn" onClick={reset}>Reset planner</button></div>
          </Card>
        </div>
      </div>
    </>
  )
}
