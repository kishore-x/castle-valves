import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// src/data/index.ts and src/data/sales.ts import each other, and sales.ts needs
// index.ts's arrays at module load while index.ts only needs sales.ts's inside a
// function. So sales.ts must evaluate first; importing it here pins that order
// instead of leaving it to whichever page happens to be imported first.
import './data/sales'
import App from './App.tsx'

// Data loading moved into the auth provider: it needs the signed-in user's
// token, so it cannot run before the login screen is answered.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
