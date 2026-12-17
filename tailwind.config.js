export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    fontFamily: { display: 'var(--font-display)', body: 'var(--font-body)' },
    colors: { ink: 'var(--ink)', muted: 'var(--muted)', accent: 'var(--accent)', deep: 'var(--deep)', soft: 'var(--soft)' },
  } },
  plugins: [],
}
