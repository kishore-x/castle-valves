// Session state for the whole app: who is signed in, and what their role lets
// them do. The server is the authority on both; this mirrors its answer so the
// UI can show the right identity and hide actions that would only 403.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { api, setUnauthorizedHandler, WRITE_ROLES, type AuthUser } from './api'
import { bootstrapData, setCurrentUser, setWriteAllowed } from './data'

type Status = 'loading' | 'signedOut' | 'signedIn'

interface AuthState {
  user: AuthUser | null
  status: Status
  canWrite: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => void
}

const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}

// Convenience for components that only care about write permission.
export function useCanWrite(): boolean {
  return useAuth().canWrite
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  // bootstrapData() refills the shared data module; running it twice for one
  // session would just redo the same fetches.
  const hydratedFor = useRef<string | null>(null)

  const adopt = useCallback(async (u: AuthUser) => {
    setCurrentUser(u.name)
    setWriteAllowed(WRITE_ROLES.includes(u.role))
    if (hydratedFor.current !== u.id) {
      await bootstrapData()
      hydratedFor.current = u.id
    }
    setUser(u)
    setStatus('signedIn')
  }, [])

  const signOut = useCallback(() => {
    api.logout()
    setWriteAllowed(false)
    hydratedFor.current = null
    setUser(null)
    setStatus('signedOut')
  }, [])

  // An expired token anywhere in the app lands here.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setWriteAllowed(false)
      hydratedFor.current = null
      setUser(null)
      setStatus('signedOut')
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  // Resume a stored session on load.
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      if (!api.token) {
        setStatus('signedOut')
        return
      }
      try {
        const u = await api.me()
        if (!cancelled) await adopt(u)
      } catch {
        if (!cancelled) {
          api.logout()
          setStatus('signedOut')
        }
      }
    })()
    return () => { cancelled = true }
  }, [adopt])

  const signIn = useCallback(async (email: string, password: string) => {
    const u = await api.login(email, password)
    await adopt(u)
  }, [adopt])

  const canWrite = user ? WRITE_ROLES.includes(user.role) : false

  return (
    <AuthContext.Provider value={{ user, status, canWrite, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}
