import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { StoreProvider } from './lib/store.jsx'
import { UIProvider } from './components/ui.jsx'
import './index.css'
createRoot(document.getElementById('root')).render(<StoreProvider><UIProvider><App /></UIProvider></StoreProvider>)
