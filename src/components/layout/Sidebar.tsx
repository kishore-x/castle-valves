import { useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Bot, ChevronUp, LogOut, Settings as SettingsIcon, User, X } from 'lucide-react'
import { ROLE_LABELS } from '../../api'
import { useAuth } from '../../auth'
import { navItems } from './navItems'
import { classNames, initials } from '../../lib/format'

export default function Sidebar({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const [meOpen, setMeOpen] = useState(false)
  const footRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (footRef.current && !footRef.current.contains(e.target as Node)) setMeOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  return (
    <>
      <div
        className={classNames(
          'fixed inset-0 z-40 bg-black/40 lg:hidden transition-opacity',
          mobileOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
      />
      <aside
        className={classNames(
          'fixed lg:static z-50 top-0 left-0 h-full w-[224px] shrink-0 bg-navy-sidebar text-[#e8edf4] flex flex-col transition-transform',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand */}
        <div className="relative flex items-center justify-center px-4 py-3.5 border-b border-white/10 shrink-0">
          <img src="/castle-logo.png" alt="Castle Valves" className="h-8 w-auto object-contain" />
          <button className="absolute right-3 lg:hidden text-white/60" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto sidebar-scroll py-2 px-2.5">
          {navItems.map((item) => (
            <div key={item.to}>
              {item.section && (
                <>
                  <div className="h-px bg-white/10 mx-1 mt-2 mb-1" />
                  <p className="text-[11px] text-[#aab6c8] px-2.5 pt-1.5 pb-1 font-medium">{item.section}</p>
                </>
              )}
              <NavLink
                to={item.to}
                end={item.to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  classNames(
                    'group flex items-center gap-2.5 rounded-md px-2.5 py-[7px] mb-0.5 text-[13px] font-medium transition-colors',
                    isActive
                      ? 'bg-navy-700 text-white shadow-[inset_3px_0_0_#e53935]'
                      : 'text-[#eef2f7] hover:bg-white/[0.06]'
                  )
                }
              >
                <item.icon size={15} className="shrink-0 opacity-90" />
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge && (
                  <span className="bg-[#2c4a75] text-white text-[10.5px] font-semibold h-[18px] min-w-[18px] px-1.5 rounded flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            </div>
          ))}

          {/* AI quick panel */}
          <div className="h-px bg-white/10 mx-1 mt-3 mb-2" />
          <NavLink
            to="/ai-assistant"
            onClick={onClose}
            className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium text-[#c9d3e0] hover:bg-white/[0.06] hover:text-white"
          >
            <Bot size={15} /> Ask Castle AI
          </NavLink>
        </nav>

        {/* Profile footer */}
        <div ref={footRef} className="relative px-2.5 pb-2.5 shrink-0">
          {meOpen && (
            <div className="absolute bottom-[62px] left-2.5 right-2.5 bg-white text-ink border border-hair rounded-md shadow-pop overflow-hidden z-20">
              <button onClick={() => { navigate('/settings'); setMeOpen(false); onClose() }} className="flex items-center gap-2 w-full px-3 py-2.5 text-sm font-semibold hover:bg-canvas">
                <User size={15} /> My Profile
              </button>
              <button onClick={() => { navigate('/settings'); setMeOpen(false); onClose() }} className="flex items-center gap-2 w-full px-3 py-2.5 text-sm font-semibold hover:bg-canvas border-t border-hair">
                <SettingsIcon size={15} /> Settings
              </button>
              <button onClick={() => { setMeOpen(false); onClose(); signOut() }} className="flex items-center gap-2 w-full px-3 py-2.5 text-sm font-semibold text-brand-red hover:bg-canvas border-t border-hair">
                <LogOut size={15} /> Sign out
              </button>
            </div>
          )}
          <button
            onClick={() => setMeOpen((o) => !o)}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md border-t border-white/10 hover:bg-white/[0.04]"
          >
            <span className="h-8 w-8 rounded-full bg-[#2c4a75] text-white font-semibold grid place-items-center text-[12px]">
              {initials(user?.name ?? '')}
            </span>
            <span className="flex-1 min-w-0 text-left leading-tight">
              <span className="block text-[12.5px] font-semibold text-white truncate">{user?.name ?? 'Signed out'}</span>
              <span className="block text-[11px] text-[#c9d3e0] truncate">{user ? ROLE_LABELS[user.role] : ''}</span>
            </span>
            <ChevronUp size={15} className="text-[#c9d3e0]" />
          </button>
        </div>
      </aside>
    </>
  )
}
