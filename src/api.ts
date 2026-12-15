// Thin API client for the Castle Valves backend.
// In production the frontend calls '/api/*' and Vercel proxies to the VM (see
// vercel.json), so there is no mixed-content or CORS issue. Override the base
// for local dev with VITE_API_URL (e.g. http://localhost:3001/api).
const ENV: Record<string, string | undefined> =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {}
const BASE = (ENV.VITE_API_URL ?? '/api').replace(/\/$/, '')

export const ROLES = [
  'admin',
  'sales_manager',
  'regional_manager',
  'sales_executive',
  'accounts',
  'operations',
] as const
export type Role = (typeof ROLES)[number]

// Must mirror WRITE_ROLES in server/src/config.ts. The server is the authority;
// this copy only decides what the UI offers, so a stale copy cannot grant access.
export const WRITE_ROLES: Role[] = ['admin', 'sales_manager', 'regional_manager']

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Admin',
  sales_manager: 'Sales Manager',
  regional_manager: 'Regional Manager',
  sales_executive: 'Sales Executive',
  accounts: 'Accounts',
  operations: 'Operations',
}

export interface AuthUser {
  id: string
  name: string
  email: string
  role: Role
}

const TOKEN_KEY = 'cv_token'

function readToken(): string | null {
  try { return localStorage.getItem(TOKEN_KEY) } catch { return null }
}

let token: string | null = readToken()

// Set by the auth provider so an expired token drops the app back to the login
// screen instead of silently re-authenticating as somebody else.
let onUnauthorized: (() => void) | null = null
export function setUnauthorizedHandler(fn: (() => void) | null): void {
  onUnauthorized = fn
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const r = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (r.status === 401) throw new ApiError(401, 'Incorrect email or password.')
  if (!r.ok) throw new ApiError(r.status, `Sign-in failed (${r.status}).`)
  const data = (await r.json()) as { token: string; user: AuthUser }
  token = data.token
  try { localStorage.setItem(TOKEN_KEY, data.token) } catch { /* ignore */ }
  return data.user
}

// Who the stored token belongs to. Throws ApiError(401) when it is missing or
// expired, which is how the app decides to show the login screen.
export async function me(): Promise<AuthUser> {
  if (!token) throw new ApiError(401, 'not signed in')
  return request('GET', '/auth/me') as Promise<AuthUser>
}

export function logout(): void {
  token = null
  try { localStorage.removeItem(TOKEN_KEY) } catch { /* ignore */ }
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
    logout()
    onUnauthorized?.()
    throw new ApiError(401, 'Your session has expired. Please sign in again.')
  }
  if (r.status === 403) {
    throw new ApiError(403, 'Your role does not allow that change.')
  }
  if (!r.ok) throw new ApiError(r.status, `${method} ${path} → ${r.status}`)
  if (r.status === 204) return null
  return r.json()
}

export const api = {
  login,
  logout,
  me,
  get: (path: string) => request('GET', path),
  post: (path: string, body: unknown) => request('POST', path, body),
  put: (path: string, body: unknown) => request('PUT', path, body),
  del: (path: string) => request('DELETE', path),
  get token() { return token },
}
