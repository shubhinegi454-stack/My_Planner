import { useEffect } from 'react'
import { useStore, uid } from './store.jsx'
import { useUI } from '../components/ui.jsx'
import { today } from './dates.js'

export const elapsed = t => t.acc + (t.since ? Date.now() - t.since : 0)
// Runs in the app shell so a focus block finishes and is logged even if you are on another page.
export function useTimerWatcher() {
  const { data, set } = useStore()
  const { toast } = useUI()
  const tm = data.timer
  useEffect(() => {
    if (!tm?.since || tm.mode === 'Stopwatch') return
    const mins = tm.mode === 'Focus' ? tm.work : tm.brk
    const done = () => {
      set(d => ({
        timer: { ...d.timer, since: 0, acc: 0, mode: tm.mode === 'Focus' ? 'Break' : 'Focus' },
        sessions: tm.mode === 'Focus' ? [...d.sessions, { id: uid(), date: today(), subjectId: tm.subjectId, minutes: mins, topic: 'Focus block', completed: '', revise: '' }] : d.sessions,
      }))
      toast(tm.mode === 'Focus' ? `${mins} minutes logged. Time for a break.` : 'Break over. Ready when you are.')
    }
    const t = setTimeout(done, Math.max(0, mins * 60000 - elapsed(tm)))
    return () => clearTimeout(t)
  }, [tm?.since, tm?.mode])
}
