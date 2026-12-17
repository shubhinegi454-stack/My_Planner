# Project Me — 2027 life planner

React 18, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide.

## Run
    npm install
    npm run dev        # local development
    npm run build      # one self-contained file in dist/index.html

## Layout
    src/lib/         storage, themes, dates, statistics, images, timer, form fields
    src/components/  shared cards, dialogs, rows and charts
    src/pages/       entrance, onboarding and one file per section

## Data
Saved in this browser (LocalStorage; pictures in IndexedDB). Nothing is sent to a server.
Move between devices with Settings > Save backup file / Restore backup.

## Limits
- Reminders show only while the planner is open.
- Built-in holidays are fixed-date ones. Add festivals that move (Holi, Diwali, Eid) as events.
- Changing currency changes the symbol and does not convert amounts.
- Fonts load from Google Fonts; offline, the browser's fallback fonts are used.
