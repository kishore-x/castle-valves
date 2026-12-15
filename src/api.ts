// Thin API client for the Castle Valves backend.
// In production the frontend calls '/api/*' and Vercel proxies to the VM (see
// vercel.json), so there is no mixed-content or CORS issue. Override the base
// for local dev with VITE_API_URL (e.g. http://localhost:3001/api).
const BASE = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/$/, '')
// A write-role user (sales_manager) so the demo can create/edit/delete.
const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL ?? 'manager@castlevalves.in'
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD ?? 'castle123'

let token: string | null = typeof localStorage !== 'undefined' ? localStorage.getItem('cv_token') : null

export async function login(email: string, password: string) {
  const r = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (!r.ok) throw new Error(`login failed (${r.status})`)
  const data = await r.json()
  token = data.token
  try { localStorage.setItem('cv_token', token!) } catch { /* ignore */ }
  return data
}

// Demo pitch: auto-login with a read-only user so the app loads DB data without
// a login wall. Replace with a real login screen when needed.
export async function ensureAuth(): Promise<void> {
  if (token) return
  await login(DEMO_EMAIL, DEMO_PASSWORD)
}

async function request(method: string, path: string, body?: unknown): Promise<any> {
  const r = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (r.status === 401) {
    token = null
    try { localStorage.removeItem('cv_token') } catch { /* ignore */ }
    await ensureAuth()
    return request(method, path, body)
  }
  if (!r.ok) throw new Error(`${method} ${path} → ${r.status}`)
  if (r.status === 204) return null
  return r.json()
}

export function logout(): void {
  token = null
  try { localStorage.removeItem('cv_token') } catch { /* ignore */ }
}

export const api = {
  login,
  logout,
  ensureAuth,
  get: (path: string) => request('GET', path),
  post: (path: string, body: unknown) => request('POST', path, body),
  put: (path: string, body: unknown) => request('PUT', path, body),
  del: (path: string) => request('DELETE', path),
  get token() { return token },
}
