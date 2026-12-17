import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Upload, GripVertical, ArrowLeft, ArrowRight } from 'lucide-react'
import { useStore, uid } from '../lib/store.jsx'
import { PageHead, Empty, AddButton, Tabs, Actions, Tick, Card, useUI } from '../components/ui.jsx'
import { putImage, getImage, delImage, shrink } from '../lib/images.js'

const CATS = ['Dream Career', 'Education', 'Dream Lifestyle', 'Travel', 'Health', 'Financial Freedom', 'Personal Growth']
const KINDS = [['text', 'Affirmation'], ['quote', 'Motivational quote'], ['milestone', 'Milestone']]
const fields = [
  { name: 'type', label: 'Kind', type: 'select', options: KINDS, half: true }, { name: 'cat', label: 'Category', type: 'select', options: CATS, half: true },
  { name: 'text', label: 'Words', type: 'textarea', required: true },
]
function Pic({ id, alt }) {
  const [src, setSrc] = useState(null)
  useEffect(() => { let on = true; getImage(id).then(s => on && setSrc(s || '')); return () => { on = false } }, [id])
  if (src === '') return <div className="p-6 text-center text-muted">Picture not on this device</div>
  return src ? <img src={src} alt={alt} className="w-full rounded-2xl block" draggable={false} /> : <div className="h-40" />
}

export default function Vision() {
  const { data, set, add, update } = useStore()
  const { form, confirm, toast } = useUI()
  const [tab, setTab] = useState('All'), [over, setOver] = useState('')
  const drag = useRef(null), file = useRef(null)
  const list = data.vision.filter(v => tab === 'All' || v.cat === tab)

  const upload = async e => {
    const files = [...e.target.files]; e.target.value = ''
    for (const f of files) {
      try {
        const img = uid(), stored = await putImage(img, await shrink(f))
        add('vision', { type: 'image', img, cat: tab === 'All' ? 'Dream Lifestyle' : tab, text: f.name.replace(/\.[^.]+$/, '') })
        toast(stored ? 'Picture added' : 'Picture added, but this browser may not keep it after closing')
      } catch { toast(`Couldn't read ${f.name}. Try a JPG or PNG.`) }
    }
  }
  const write = (item = {}) => form({ title: item.id ? 'Edit card' : 'New card', fields: item.type === 'image' ? [{ name: 'cat', label: 'Category', type: 'select', options: CATS }, { name: 'text', label: 'Caption' }] : fields, initial: { cat: tab === 'All' ? CATS[0] : tab, ...item }, onSubmit: v => item.id ? update('vision', item.id, v) : add('vision', v) })
  const move = (from, to) => set(d => {
    const a = [...d.vision], i = a.findIndex(x => x.id === from), j = a.findIndex(x => x.id === to)
    if (i < 0 || j < 0 || i === j) return {}
    const [m] = a.splice(i, 1); a.splice(j, 0, m); return { vision: a }
  })
  return (
    <>
      <PageHead title="Vision Board" sub="Drag cards to rearrange. Every change saves itself.">
        <button className="btn" onClick={() => file.current.click()}><Upload size={15} />Upload pictures</button>
        <input ref={file} type="file" accept="image/*" multiple hidden onChange={upload} />
        <AddButton onClick={() => write()}>Words or milestone</AddButton>
      </PageHead>
      <Tabs items={['All', ...CATS]} value={tab} onChange={setTab} />
      {!list.length ? <Card><Empty action="Upload a picture" onAction={() => file.current.click()}>Your 2027 collage is waiting. Add a picture, an affirmation or a milestone.</Empty></Card> :
        <div className="columns-1 sm:columns-2 lg:columns-3 2xl:columns-4 gap-4">
          {list.map((v, i) => (
            <motion.div layout key={v.id} initial={{ scale: .95 }} animate={{ scale: 1 }} className="break-inside-avoid mb-4">
              <div draggable onDragStart={e => { drag.current = v.id; e.dataTransfer.setData('text/plain', v.id) }} onDragOver={e => { e.preventDefault(); setOver(v.id) }} onDragEnd={() => setOver('')}
                onDrop={e => { e.preventDefault(); move(drag.current, v.id); setOver('') }} className="glass p-3 lift cursor-grab" style={{ outline: over === v.id ? '2px dashed var(--accent)' : 'none', background: v.type === 'quote' ? 'linear-gradient(140deg,color-mix(in srgb,var(--soft) 75%,transparent),var(--glass))' : undefined }}>
                {v.type === 'image' && <><Pic id={v.img} alt={v.text} />{v.text && <p className="mt-2 px-1 font-display italic text-lg break-words">{v.text}</p>}</>}
                {v.type === 'text' && <p className="font-display text-2xl p-3 text-center break-words">{v.text}</p>}
                {v.type === 'quote' && <p className="font-display italic text-xl p-3 break-words">“{v.text}”</p>}
                {v.type === 'milestone' && <div className="flex gap-3 p-2 items-start"><Tick on={v.done} label={`Reached: ${v.text}`} onClick={() => update('vision', v.id, { done: !v.done })} /><div><div className="label">Milestone</div><p className={`font-semibold ${v.done ? 'line-through opacity-60' : ''}`}>{v.text}</p></div></div>}
                <div className="flex items-center gap-1 mt-1">
                  <GripVertical size={14} className="text-muted" /><span className="label flex-1 !tracking-wide">{v.cat}</span>
                  <button className="icon-btn" disabled={!i} style={{ opacity: i ? 1 : .3 }} onClick={() => move(v.id, list[i - 1].id)} aria-label="Move earlier"><ArrowLeft size={14} /></button>
                  <button className="icon-btn" disabled={i === list.length - 1} style={{ opacity: i < list.length - 1 ? 1 : .3 }} onClick={() => move(v.id, list[i + 1].id)} aria-label="Move later"><ArrowRight size={14} /></button>
                  <Actions label="card" onEdit={() => write(v)} onDelete={() => confirm('Delete this card?', 'It leaves your vision board for good.', () => { if (v.img) delImage(v.img); set(d => ({ vision: d.vision.filter(x => x.id !== v.id) })) })} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>}
    </>
  )
}
