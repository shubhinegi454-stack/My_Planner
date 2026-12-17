import React, { useEffect, useMemo, useRef } from 'react'
import { motion } from 'framer-motion'

const PARTS = ['Today', 'Habits', 'Goals', 'To-do', 'Journal', 'Vision']
const at = (r, deg) => [200 + r * Math.cos(deg * Math.PI / 180), 200 + r * Math.sin(deg * Math.PI / 180)]

// Stardust that spirals in to form the wheel, then keeps orbiting it
function Cosmos() {
  const ref = useRef(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const c = ref.current, x = c.getContext('2d')
    let raf, start
    const stars = Array.from({ length: 320 }, (_, i) => ({ a: Math.random() * 6.283, r: .9 + Math.random() * 1.6, far: 3 + Math.random() * 5, s: .6 + Math.random() * 1.8, v: .05 + Math.random() * .12, wait: Math.random() * .7, col: ['#ffe2b0', '#ffffff', '#ffb3d4', '#ff9fcf'][i % 4] }))
    const draw = now => {
      start ??= now
      const t = (now - start) / 1000, w = c.clientWidth, h = c.clientHeight
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
      x.clearRect(0, 0, w, h)
      const wheel = c.parentElement.querySelector('[data-wheel]')
      const cx = w / 2, cy = wheel.offsetTop + wheel.offsetHeight / 2, R = wheel.offsetWidth / 2
      stars.forEach(p => {
        const k = 1 - Math.pow(1 - Math.min(1, Math.max(0, (t - p.wait) / 2.2)), 3)
        const d = R * (p.far + (p.r - p.far) * k), a = p.a + t * p.v + (1 - k) * 3
        x.globalAlpha = .35 + .55 * Math.abs(Math.sin(t * 1.5 + p.a * 7))
        x.fillStyle = p.col
        x.beginPath(); x.arc(cx + d * Math.cos(a), cy + d * Math.sin(a), p.s, 0, 6.283); x.fill()
      })
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={ref} className="cosmos" aria-hidden="true" />
}

export default function Intro({ onBegin, returning }) {
  const dots = useMemo(() => Array.from({ length: 38 }, (_, i) => ({ left: `${(i * 47) % 100}%`, top: `${(i * 29) % 96}%`, s: 1.5 + (i % 3), d: 5 + (i % 6), delay: -(i % 9) })), [])
  return (
    <div className="intro flex flex-col items-center justify-center px-5 py-8 text-center">
      <span className="ribbon" style={{ top: '-8%', left: '-20%', background: '#ff6fae' }} />
      <span className="ribbon" style={{ bottom: '-6%', right: '-25%', background: '#ff4fa8', animationDelay: '-5s' }} />
      <Cosmos />
      {dots.map((p, i) => <span key={i} className="particle" style={{ left: p.left, top: p.top, width: p.s, height: p.s, animationDuration: p.d + 's', animationDelay: p.delay + 's' }} />)}
      <motion.div className="rays" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 2.5 }}><i /></motion.div>
      <motion.div data-wheel className="relative w-full" style={{ maxWidth: 'min(400px, 46vh)' }} initial={{ scale: .2, opacity: 0, rotate: -120 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ delay: .9, type: 'spring', stiffness: 60, damping: 13 }}>
        {[2.2, 3.7, 5.2].map(d => <span key={d} className="shock" style={{ animationDelay: d + 's' }} />)}
        <motion.div className="absolute -inset-12 rounded-full" style={{ background: 'radial-gradient(circle, rgba(255,219,170,.95) 36%, rgba(255,205,170,.42) 55%, transparent 71%)' }}
          animate={{ opacity: [.75, 1, .75], scale: [1, 1.04, 1] }} transition={{ duration: 6, repeat: Infinity }} />
        <svg viewBox="0 0 400 400" className="relative block w-full" role="img" aria-label="Vision, Today, Habits, Goals, To-do and Journal">
          <circle cx="200" cy="200" r="188" fill="rgba(94,14,55,.9)" />
          {PARTS.map((p, i) => { const [x, y] = at(186, i * 60 - 90), [a, b] = at(186, i * 60 - 30); return (
            <motion.path key={'s' + p} d={`M200,200 L${x},${y} A186,186 0 0 1 ${a},${b} Z`} fill="#ffd9a0" style={{ transformOrigin: '200px 200px' }}
              initial={{ scale: 0, fillOpacity: .5 }} animate={{ scale: 1, fillOpacity: [0, .22, 0] }} whileHover={{ fillOpacity: .34, transition: { duration: .2 } }}
              transition={{ scale: { delay: .4 + i * .15, duration: .7 }, fillOpacity: { delay: 3 + i * .8, duration: 1.6, repeat: Infinity, repeatDelay: 3.2 } }} />) })}
          <motion.circle cx="200" cy="200" r="190" fill="none" stroke="#ffeadb" strokeWidth="2.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.2, ease: 'easeInOut' }} />
          <motion.g style={{ transformOrigin: '200px 200px' }} initial={{ rotate: -60, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 2.6, delay: .5, ease: 'easeOut' }}>
            {[0, 1, 2, 3, 4, 5].map(i => { const [x, y] = at(188, i * 60 - 90); const [a, b] = at(16, i * 60 - 90); return <line key={i} x1={a} y1={b} x2={x} y2={y} stroke="rgba(255,235,225,.45)" /> })}
            <circle cx="200" cy="200" r="66" fill="none" stroke="rgba(255,235,225,.35)" />
            <circle cx="200" cy="200" r="130" fill="none" stroke="rgba(255,235,225,.25)" />
          </motion.g>
          <motion.circle cx="200" cy="200" r="188" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="60 1121" opacity=".8" style={{ transformOrigin: '200px 200px' }} animate={{ rotate: 360 }} transition={{ duration: 18, ease: 'linear', repeat: Infinity }} />
          {PARTS.map((p, i) => { const [x, y] = at(130, i * 60 - 60); return (
            <motion.text key={p} x={x} y={y + 8} textAnchor="middle" fill="#fff6f0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 + [1, 2, 3, 4, 5, 0][i] * .35, duration: .9 }}
              pointerEvents="none" style={{ font: 'italic 25px var(--font-display)', textShadow: '0 0 12px rgba(255,220,200,.8)' }}>{p}</motion.text>) })}
          <motion.circle cx="200" cy="200" r="14" fill="#ffe3d0" opacity=".25" animate={{ r: [9, 26, 9], opacity: [.45, .05, .45] }} transition={{ duration: 3.2, repeat: Infinity }} />
          <circle cx="200" cy="200" r="5" fill="#fff" />
        </svg>
        {[[14, 0], [23, -9]].map(([d, w]) => <span key={d} className="orbit" style={{ animationDuration: d + 's', animationDelay: w + 's' }}><i /></span>)}
      </motion.div>
      <motion.div className="relative mt-9 max-w-xl" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.8, duration: 1.1 }}>
        <p className="font-display tracking-[.45em] text-sm mb-3" style={{ color: '#ffdccb' }}>PROJECT ME</p>
        <h1 className="text-[26px] sm:text-4xl leading-tight">{'You are the author, the architect and the greatest project of your life.'.split(' ').map((w, i) => (
          <motion.span key={i} className="inline-block mr-[.25em]" initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 2 + i * .09, duration: .6 }}
            style={i > 6 && i < 10 ? { color: '#ffd3c4', fontStyle: 'italic' } : undefined}>{w}</motion.span>))}</h1>
        <p className="mt-3 text-[14px] sm:text-[15px] opacity-85">Everything that lives in your head — tasks, habits, goals, thoughts, and your self-care path — finds its place here. Leave room for rest, and remember: time is the most precious thing you own. Treat it gently.</p>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: .96 }} onClick={onBegin} className="shine mt-6 rounded-full px-8 py-3.5 font-semibold"
          style={{ background: '#fbe7e3', color: '#493044', boxShadow: '0 0 34px rgba(255,205,190,.6)' }}>{returning ? 'Continue Your Journey' : 'Begin Your Journey'} →</motion.button>
      </motion.div>
    </div>
  )
}
