export const THEMES = {
  rose:     { name:'Berry Rose',        a:'#8e1a50', b:'#bc2d6e', c:'#9a1f62', d:'#c4527e', accent:'#c92670', deep:'#493044', ink:'#493044' },
  plum:     { name:'Plum & Champagne',    a:'#e9dbe6', b:'#c9a5c0', c:'#d9c8e0', d:'#f5e5c9', accent:'#8d5a86', deep:'#3b2238', ink:'#3b2238' },
  graphite: { name:'Graphite & Mint',     a:'#e3ebe8', b:'#c2e3d6', c:'#d6dde0', d:'#eef2ea', accent:'#3f8a75', deep:'#2b3437', ink:'#242d30' },
  forest:   { name:'Forest & Gold',       a:'#e7ecdf', b:'#bfd2b6', c:'#dfe6d2', d:'#f2e2b6', accent:'#8a7229', deep:'#23402f', ink:'#1f3528' },
  midnight: { name:'Midnight & Silver',   a:'#e2e6f2', b:'#bcc6e4', c:'#d9dbe6', d:'#eef0f6', accent:'#5566a8', deep:'#1b2244', ink:'#1b2244' },
  caramel:  { name:'Champagne & Caramel', a:'#f7ecd9', b:'#eccfa6', c:'#f2e1d3', d:'#fbf3e3', accent:'#a5682f', deep:'#4a3020', ink:'#432c1e' },
}
export const PINKS = ['#b5618c', '#d0588c', '#c985a5', '#a8456f', '#9b5fa3', '#c9677a']
export const FONTS = {
  editorial: { name:'Planner', display:"'Playfair Display',Georgia,serif", body:"'Poppins',system-ui,sans-serif" },
  classic:   { name:'Classic',   display:"'Playfair Display',Georgia,serif", body:"'Inter',system-ui,sans-serif" },
  romantic:  { name:'Romantic',  display:"'Cormorant Garamond',Garamond,serif", body:"'Nunito',system-ui,sans-serif" },
}
const mix = (x, y, p) => `color-mix(in srgb, ${x} ${p}%, ${y})`
export function applyTheme({ theme, mode, pink, font }) {
  const t = THEMES[theme] || THEMES.rose
  const accent = pink || t.accent
  const dark = mode === 'dark'
  const f = FONTS[font] || FONTS.editorial
  const vars = dark ? {
    ink:'#fbeef5', muted:mix(t.b, t.deep, 72), accent:mix(accent, '#ffffff', 68), deep:mix(accent, t.deep, 60), soft:mix(accent, t.deep, 35),
    a:mix(t.deep, '#0d0810', 62), b:mix(accent, '#140c17', 42), c:mix(t.deep, '#000', 88), d:mix(accent, '#140c17', 24),
    glass:'rgba(255,255,255,.075)', line:'rgba(255,255,255,.14)', field:'rgba(255,255,255,.09)', solid:mix(t.deep, '#120b15', 70),
  } : {
    ink:t.ink, muted:mix(t.ink, t.a, 72), accent, deep:t.deep, soft:t.b, a:t.a, b:t.b, c:t.c, d:t.d,
    glass:'rgba(255,255,255,.46)', line:'rgba(255,255,255,.78)', field:'rgba(255,255,255,.64)', solid:mix(t.a, '#ffffff', 45),
  }
  // Berry Rose is the rich look: light text on deep pink, deeper plum in dark mode
  const berry = t === THEMES.rose
  const soft = c => mix(c, '#ffffff', 40)
  if (berry) Object.assign(vars, {
    ink:'#fff5f8', muted:'#f6cfe0', accent: pink ? soft(pink) : '#ffc2da', deep:'#f25c9f', soft:'#c9467f',
    a: dark ? '#2a0a1d' : '#8e1a50', b: dark ? '#6d1445' : '#bc2d6e', c: dark ? '#4a1038' : '#9a1f62', d: dark ? '#57203a' : '#c4527e',
    glass:'rgba(255,255,255,.1)', line:'rgba(255,235,243,.24)', field:'rgba(255,255,255,.13)', solid: dark ? '#40102c' : '#861c50',
  })
  const r = document.documentElement
  const extra = {
    panel: berry ? 'linear-gradient(150deg,rgba(255,190,218,.2),rgba(255,255,255,.06))' : 'var(--glass)',
    g1: berry ? '#d62a78' : 'var(--deep)', g2: berry ? '#a81f68' : 'var(--accent)',
    rail: berry ? (dark ? 'linear-gradient(170deg,#5c0f38,#22071a)' : 'linear-gradient(170deg,#ac1c5f,#78103f)') : `linear-gradient(170deg,${mix(t.deep, accent, 80)},${mix(t.deep, '#000', 80)})`,
  }
  Object.entries(extra).forEach(([k, v]) => r.style.setProperty('--' + k, v))
  Object.entries(vars).forEach(([k, v]) => r.style.setProperty('--' + k, v))
  r.style.setProperty('--font-display', f.display)
  r.style.setProperty('--font-body', f.body)
  r.style.colorScheme = dark || berry ? 'dark' : 'light'
}
