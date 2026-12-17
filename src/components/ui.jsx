import React, { createContext, useContext, useEffect, useRef, useState, useCallback, useId } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Check, Pencil, Trash2, Plus, Sparkles } from 'lucide-react'

const Ctx = createContext(null)
export const useUI = () => useContext(Ctx)

export function UIProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const [dialog, setDialog] = useState(null)
  const toast = useCallback(msg => {
    const id = Math.random()
    setToasts(t => [...t.slice(-2), { id, msg }]); setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200)
  }, [])
  const confirm = useCallback((title, body, onYes, yes = 'Delete') => setDialog({ kind: 'confirm', title, body, onYes, yes }), [])
  const form = useCallback(cfg => setDialog({ kind: 'form', ...cfg }), [])
  const close = () => setDialog(null)
  return (
    <Ctx.Provider value={{ toast, confirm, form, close }}>
      {children}
      <AnimatePresence>
        {dialog && (
          <Modal key="m" title={dialog.title} onClose={close}>
            {dialog.kind === 'confirm' ? (
              <>
                <p className="text-muted mb-5">{dialog.body}</p>
                <div className="flex justify-end gap-2">
                  <button className="btn" onClick={close}>Cancel</button>
                  <button className="btn btn-primary" onClick={() => { dialog.onYes(); close() }}>{dialog.yes}</button>
                </div>
              </>
            ) : <Form {...dialog} onClose={close} />}
          </Modal>
        )}
      </AnimatePresence>
      <div className="fixed z-[60] bottom-5 inset-x-0 flex flex-col items-center gap-2 pointer-events-none px-4" role="status">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div key={t.id} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}
              className="rounded-full px-5 py-2.5 text-white shadow-xl flex items-center gap-2" style={{ background: 'linear-gradient(120deg,#493044,#a95c86)' }}>
              <Sparkles size={15} /> {t.msg}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  )
}

export function Modal({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const k = e => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    ref.current?.querySelector('input,textarea,select,button.btn')?.focus()
    return () => window.removeEventListener('keydown', k)
  }, [])
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center p-4"
      style={{ background: 'rgba(40,20,40,.42)', backdropFilter: 'blur(6px)' }} onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <motion.div ref={ref} initial={{ y: 26, scale: .97 }} animate={{ y: 0, scale: 1 }} role="dialog" aria-modal="true" aria-label={title}
        className="glass w-full max-w-lg max-h-[88vh] overflow-y-auto scroll-thin p-6" style={{ background: 'color-mix(in srgb,var(--solid) 94%,transparent)' }}>
        <div className="flex items-center justify-between mb-4"><h2 className="text-2xl">{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
        {children}
      </motion.div>
    </motion.div>
  )
}

// field: { name, label, type: text|textarea|number|date|time|select|days, options, required, half, min, max }
function Form({ fields, initial = {}, onSubmit, submit = 'Save', onClose }) {
  const [v, setV] = useState(() => Object.fromEntries(fields.map(f => [f.name, initial[f.name] ?? f.default ?? (f.type === 'days' ? [] : f.type === 'select' ? opt(f.options[0])[0] : '')])))
  const [error, setError] = useState('')
  const sent = useRef(false) // blocks repeat saves while the dialog is closing
  const change = (n, x) => setV(s => ({ ...s, [n]: x }))
  const go = e => {
    e.preventDefault()
    if (sent.current) return
    const box = e.currentTarget.closest('form')
    if ([...box.elements].some(el => el.validity?.badInput)) return setError('Finish or clear the incomplete date or time.')
    if (fields.some(f => f.type === 'date' && v[f.name] && !/^(19|20|21)\d\d-/.test(v[f.name]))) return setError('Check the year in your date.')
    const missing = fields.find(f => f.required && !String(v[f.name]).trim())
    if (missing) return setError(`Add a ${missing.label.toLowerCase()} to save this.`)
    if (v.start && v.end && v.end < v.start) return setError('End time needs to be after the start time.')
    const bad = fields.find(f => f.type === 'days' && v.freq === 'days' && !v[f.name].length)
    if (bad) return setError('Pick at least one day.')
    const out = { ...v }
    fields.forEach(f => { if (f.type === 'number') out[f.name] = v[f.name] === '' ? 0 : Number(v[f.name]) })
    if (initial.id) out.id = initial.id
    const problem = onSubmit(out)
    if (typeof problem === 'string') return setError(problem)
    sent.current = true; onClose()
  }
  return (
    <form onSubmit={e => e.preventDefault()} onKeyDown={e => e.key === 'Enter' && e.target.tagName === 'INPUT' && go(e)} noValidate className="grid grid-cols-2 gap-3">
      {fields.map(f => (
        <label key={f.name} className={`flex flex-col gap-1 min-w-0 ${f.half ? 'col-span-2 sm:col-span-1' : 'col-span-2'}`}>
          <span className="label">{f.label}</span>
          {f.type === 'textarea' ? <textarea className="field" rows={f.rows || 3} value={v[f.name]} onChange={e => change(f.name, e.target.value)} />
            : f.type === 'select' ? <select className="field" value={v[f.name]} onChange={e => change(f.name, f.numeric ? Number(e.target.value) : e.target.value)}>
              {f.options.map(o => <option key={opt(o)[0]} value={opt(o)[0]}>{opt(o)[1]}</option>)}</select>
            : f.type === 'days' ? <div className="flex flex-wrap gap-1.5">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d, i) =>
              <button type="button" key={d} className="chip" aria-pressed={v[f.name].includes(i)} onClick={() => change(f.name, v[f.name].includes(i) ? v[f.name].filter(x => x !== i) : [...v[f.name], i])}>{d}</button>)}</div>
            : <input className="field" type={f.type || 'text'} min={f.min} max={f.max} value={v[f.name]} onChange={e => change(f.name, e.target.value)} />}
        </label>
      ))}
      {error && <p className="col-span-2 font-semibold text-accent" role="alert">{error}</p>}
      <div className="col-span-2 flex justify-end gap-2 mt-2">
        <button type="button" className="btn" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-primary" onClick={go}>{submit}</button>
      </div>
    </form>
  )
}
const opt = o => Array.isArray(o) ? o : [o, o]

export function Card({ title, action, children, className = '', onOpen }) {
  return (
    <motion.section initial={{ y: 14 }} animate={{ y: 0 }} className={`glass p-5 min-w-0 ${className}`}>
      {(title || action) && <header className="flex items-center justify-between gap-2 mb-3">
        {onOpen ? <button className="text-left" onClick={onOpen}><h2 className="text-xl">{title} <span className="text-accent">→</span></h2></button> : <h2 className="text-xl">{title}</h2>}
        <div className="flex gap-1.5 flex-wrap justify-end">{action}</div></header>}
      {children}
    </motion.section>
  )
}
export const PageHead = ({ title, sub, children }) => (
  <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
    <div><h1 className="text-3xl sm:text-4xl">{title}</h1>{sub && <p className="text-muted mt-1">{sub}</p>}</div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
)
export const Empty = ({ children, action, onAction }) => (
  <div className="text-center py-6 px-3 text-muted">
    <Sparkles className="mx-auto mb-2 text-accent" size={20} /><p>{children}</p>
    {action && <button className="btn mt-3" onClick={onAction}><Plus size={15} />{action}</button>}
  </div>
)
export const AddButton = ({ children, onClick, primary = true }) => <button className={`btn ${primary ? 'btn-primary' : ''}`} onClick={onClick}><Plus size={15} />{children}</button>
export const Actions = ({ onEdit, onDelete, label }) => (
  <span className="flex flex-none">
    {onEdit && <button className="icon-btn" onClick={onEdit} aria-label={`Edit ${label}`}><Pencil size={14} /></button>}
    {onDelete && <button className="icon-btn" onClick={onDelete} aria-label={`Delete ${label}`}><Trash2 size={14} /></button>}
  </span>
)
export const Tick = ({ on, onClick, label, size = 22 }) => (
  <motion.button whileTap={{ scale: .8 }} onClick={onClick} aria-pressed={!!on} aria-label={label} className="grid place-items-center rounded-lg flex-none"
    style={{ width: size, height: size, border: '1.5px solid var(--accent)', background: on ? 'linear-gradient(135deg,var(--deep),var(--accent))' : 'var(--field)', color: '#fff' }}>
    {on && <Check size={size - 8} strokeWidth={3} />}
  </motion.button>
)
export const Bar = ({ value }) => (
  <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--field)' }} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
    <motion.div className="h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${Math.min(100, Math.max(0, value))}%` }} style={{ background: 'linear-gradient(90deg,var(--accent),var(--deep))' }} />
  </div>
)
export function Ring({ value, size = 96, stroke = 9, label }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, id = useId()
  return (
    <div className="relative flex-none" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" style={{ overflow: 'visible', filter: 'drop-shadow(0 0 6px color-mix(in srgb,var(--deep) 45%,transparent))' }}>
        <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" style={{ stopColor: 'var(--accent)' }} /><stop offset=".55" style={{ stopColor: 'var(--deep)' }} /><stop offset="1" style={{ stopColor: '#b77cf0' }} /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--field)" strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c}
          initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - Math.min(100, value) / 100) }} transition={{ duration: .9 }} />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center leading-tight">
        <span className="font-display num" style={{ fontSize: size / 4.2 }}>{Math.round(value)}%</span>{label && <span className="text-[10px] text-muted">{label}</span>}
      </div>
    </div>
  )
}
export const Stat = ({ value, label, icon: Icon, tone }) => <div className={`glass p-4 lift min-w-0 ${tone ? 'stat' : ''}`} style={tone && { '--t1': tone[0], '--t2': tone[1] }}>{Icon && <Icon size={20} className="mb-2" />}<div className="font-display text-3xl num break-words">{value}</div><div className={tone ? 'text-[13px]' : 'text-muted text-[13px]'}>{label}</div></div>
export const Tabs = ({ items, value, onChange }) => (
  <div className="flex flex-wrap gap-1.5 mb-4" role="group">{items.map(i => <button key={i} className="chip" aria-pressed={value === i} onClick={() => onChange(i)}>{i}</button>)}</div>
)
