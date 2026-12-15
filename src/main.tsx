import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { bootstrapData } from './data'

const root = createRoot(document.getElementById('root')!)

root.render(
  <div style={{ display: 'grid', placeItems: 'center', minHeight: '100vh', fontFamily: 'system-ui, sans-serif', color: '#64748b', fontSize: 15 }}>
    Loading Castle Valves…
  </div>,
)

// Pull the demo data from the backend DB, then render. Falls back to bundled
// data if the backend is unreachable (bootstrapData swallows its own errors).
bootstrapData().finally(() => {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
