import { useState, type FormEvent } from 'react'
import { AlertCircle, Loader2, Lock, Mail, Sparkles } from 'lucide-react'
import { useAuth } from '../auth'

// Beta testing: this is a demo deployment with seeded accounts, not production
// data, so surfacing the credentials on the login screen is intentional.
const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@castlevalves.in' },
  { label: 'Sales Manager', email: 'manager@castlevalves.in' },
  { label: 'Regional Manager', email: 'regional@castlevalves.in' },
  { label: 'Sales Executive', email: 'exec@castlevalves.in' },
  { label: 'Accounts', email: 'accounts@castlevalves.in' },
  { label: 'Operations', email: 'ops@castlevalves.in' },
]
const DEMO_PASSWORD = 'castle123'

export default function Login() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  function fillDemo(demoEmail: string) {
    setEmail(demoEmail)
    setPassword(DEMO_PASSWORD)
    setError(null)
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    setError(null)
    setBusy(true)
    try {
      await signIn(email.trim(), password)
      // On success the provider flips to signedIn and App swaps in the CRM.
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.')
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.1fr_1fr] bg-white">
      {/* Brand panel */}
      <div className="hidden lg:flex flex-col justify-between bg-navy-sidebar text-white px-12 py-10">
        <img src="/castle-logo.png" alt="Castle Valves" className="h-10 w-auto object-contain self-start" />
        <div>
          <h2 className="text-[34px] font-extrabold tracking-[-0.025em] leading-[1.15]">
            Sales &amp; operations,<br />one register.
          </h2>
          <p className="text-[15px] text-[#c9d3e0] mt-4 max-w-[420px] leading-relaxed">
            Enquiries, pipeline, quotations, orders and approvals for the Castle Valves team.
          </p>
        </div>
        <p className="text-[12px] text-[#8ea2bd]">© {new Date().getFullYear()} Castle Valves</p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[380px]">
          <img src="/castle-logo.png" alt="Castle Valves" className="h-9 w-auto object-contain mb-8 lg:hidden" />
          <h1 className="text-[27px] font-extrabold text-ink tracking-[-0.025em]">Sign in</h1>
          <p className="text-[14.5px] text-[#3f4349] mt-1.5">Use the account your administrator gave you.</p>

          <form onSubmit={onSubmit} className="mt-7 space-y-4">
            <label className="block">
              <span className="block text-[13px] font-semibold text-ink mb-1.5">Email</span>
              <span className="relative block">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft pointer-events-none" />
                <input
                  type="email"
                  required
                  autoFocus
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@castlevalves.in"
                  className="w-full rounded-md border border-hair pl-9 pr-3 py-2.5 text-[14px] text-ink outline-none focus:border-navy-800 focus:ring-2 focus:ring-navy-800/15"
                />
              </span>
            </label>

            <label className="block">
              <span className="block text-[13px] font-semibold text-ink mb-1.5">Password</span>
              <span className="relative block">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft pointer-events-none" />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-md border border-hair pl-9 pr-3 py-2.5 text-[14px] text-ink outline-none focus:border-navy-800 focus:ring-2 focus:ring-navy-800/15"
                />
              </span>
            </label>

            {error && (
              <p role="alert" className="flex items-start gap-2 text-[13px] font-semibold text-brand-red bg-brand-red/5 border border-brand-red/20 rounded-md px-3 py-2.5">
                <AlertCircle size={15} className="shrink-0 mt-px" /> {error}
              </p>
            )}

            <button type="submit" disabled={busy} className="btn-primary w-full justify-center disabled:opacity-60">
              {busy ? <><Loader2 size={16} className="animate-spin" /> Signing in…</> : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 rounded-lg border border-hair bg-[#f7f8fa] px-4 py-3.5">
            <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-soft">
              <Sparkles size={13} className="text-navy-800" /> Beta demo — click a role to autofill
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
              {DEMO_ACCOUNTS.map((a) => (
                <button
                  key={a.email}
                  type="button"
                  onClick={() => fillDemo(a.email)}
                  className="text-left rounded-md border border-hair bg-white px-2.5 py-1.5 text-[12px] font-medium text-ink hover:border-navy-800/40 hover:bg-navy-800/5 transition-colors"
                >
                  {a.label}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-[11.5px] text-ink-soft">
              Password for every demo account: <code className="font-mono font-semibold text-ink">{DEMO_PASSWORD}</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
