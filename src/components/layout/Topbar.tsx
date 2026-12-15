import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, Calendar, Menu, Search, Sparkles } from 'lucide-react'
import { notifications, updateRecord } from '../../data'
import { navItems } from './navItems'
import { classNames, initials } from '../../lib/format'
import { useAuth } from '../../auth'

function useClock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return now
}

function useCrumbs() {
  const { pathname } = useLocation()
  if (pathname === '/') return [{ label: 'Dashboard', strong: true }]
  const idx = navItems
    .map((n, i) => ({ n, i }))
    .filter(({ n }) => n.to !== '/' && (pathname === n.to || pathname.startsWith(n.to + '/')))
    .sort((a, b) => b.n.to.length - a.n.to.length)[0]
  if (!idx) return [{ label: 'Dashboard', strong: true }]
  const match = idx.n
  // Walk backwards to the nearest group header for this item.
  let section = 'Castle Valves'
  for (let i = idx.i; i >= 0; i--) {
    if (navItems[i].section) {
      section = navItems[i].section as string
      break
    }
  }
  const extra = pathname.slice(match.to.length).replace(/^\//, '')
  const crumbs: { label: string; strong?: boolean }[] = [
    { label: section },
    { label: match.label, strong: !extra },
  ]
  if (extra) crumbs.push({ label: extra, strong: true })
  return crumbs
}

export default function Topbar({ onMenu }: { onMenu: () => void }) {
  const { user } = useAuth()
  const now = useClock()
  const navigate = useNavigate()
  const crumbs = useCrumbs()
  const [query, setQuery] = useState('')
  const [showResults, setShowResults] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [, setVersion] = useState(0)
  const unread = notifications.filter((n) => n.unread).length

  const notifRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false)
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setShowResults(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const dateStr = now.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })
  const timeStr = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true })
  const matches = query ? navItems.filter((n) => n.label.toLowerCase().includes(query.toLowerCase())).slice(0, 6) : []

  return (
    <header className="h-16 shrink-0 bg-white border-b border-hair flex items-center gap-3 px-4 lg:px-6">
      <button className="lg:hidden text-ink-soft" onClick={onMenu}>
        <Menu size={22} />
      </button>

      {/* Breadcrumbs */}
      <div className="hidden md:flex items-center gap-2 text-[13.5px] shrink-0">
        {crumbs.map((c, i) => (
          <span key={i} className="flex items-center gap-2">
            {i > 0 && <span className="text-[#b5b9c0]">/</span>}
            <span className={c.strong ? 'font-semibold text-ink' : 'text-[#555]'}>{c.label}</span>
          </span>
        ))}
      </div>

      <div className="flex-1" />

      {/* Search */}
      <div ref={searchRef} className="relative w-full max-w-sm">
        <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#444]" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setShowResults(true)
          }}
          onFocus={() => setShowResults(true)}
          placeholder="Search customer, enquiry, quotation…"
          className="w-full rounded-[5px] border border-[#d6d9de] bg-white pl-10 pr-3 h-10 text-sm outline-none focus:border-navy-800 focus:ring-[3px] focus:ring-navy-800/15"
        />
        {showResults && matches.length > 0 && (
          <div className="absolute top-full mt-1.5 w-full card shadow-pop py-1.5 z-30 animate-fade">
            <p className="px-3 py-1 text-2xs font-semibold uppercase tracking-wide text-ink-soft">Modules</p>
            {matches.map((m) => (
              <button
                key={m.to}
                onClick={() => {
                  navigate(m.to)
                  setQuery('')
                  setShowResults(false)
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-canvas text-ink"
              >
                <m.icon size={15} className="text-ink-soft" />
                {m.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Castle AI */}
      <button
        onClick={() => navigate('/ai-assistant')}
        className="hidden xl:inline-flex items-center gap-1.5 rounded-[5px] border border-[#d6d9de] bg-white px-3 h-10 text-sm font-semibold text-ink hover:bg-canvas"
      >
        Castle AI <Sparkles size={14} className="text-brand-red" />
      </button>

      {/* Date / time */}
      <div className="hidden xl:flex items-center gap-2">
        <Calendar size={17} className="text-ink-soft" />
        <div className="leading-tight text-right">
          <p className="text-[12px] font-semibold text-ink">{dateStr}</p>
          <p className="text-[11px] text-ink-soft">{timeStr}</p>
        </div>
      </div>

      {/* Notifications */}
      <div ref={notifRef} className="relative">
        <button
          onClick={() => setNotifOpen((o) => !o)}
          className="relative h-10 w-10 rounded-lg hover:bg-canvas grid place-items-center text-ink"
        >
          <Bell size={21} strokeWidth={1.8} />
          {unread > 0 && <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand-red ring-2 ring-white" />}
        </button>
        {notifOpen && (
          <div className="absolute right-0 top-full mt-1.5 w-80 card shadow-pop z-30 animate-fade overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-hair">
              <p className="font-semibold text-ink text-sm">Notifications</p>
              <span className="chip bg-canvas text-ink-soft border-hair">{unread} new</span>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={async () => {
                    if (n.unread) {
                      n.unread = false
                      setVersion((v) => v + 1)
                      try { await updateRecord('notifications', String(n.id), { unread: false }) } catch { /* ignore */ }
                    }
                    setNotifOpen(false)
                    navigate('/tasks')
                  }}
                  className={classNames('px-4 py-3 border-b border-hair/70 hover:bg-canvas cursor-pointer flex gap-3', n.unread && 'bg-[#fff8f1]')}
                >
                  <span className={classNames('mt-1.5 h-2 w-2 rounded-full shrink-0', n.unread ? 'bg-brand-red' : 'bg-hair')} />
                  <div>
                    <p className="text-sm text-ink leading-snug">{n.text}</p>
                    <p className="text-2xs text-ink-soft mt-0.5">{n.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => { navigate('/tasks'); setNotifOpen(false) }} className="w-full text-center text-sm font-semibold text-navy-800 py-2.5 hover:bg-canvas">
              View all
            </button>
          </div>
        )}
      </div>

      {/* Avatar */}
      <button onClick={() => navigate('/settings')} title={user?.name ?? ''} className="h-10 w-10 rounded-full bg-[#eceef1] text-ink font-bold grid place-items-center text-sm hover:ring-2 hover:ring-navy-800/15">
        {initials(user?.name ?? '')}
      </button>
    </header>
  )
}
