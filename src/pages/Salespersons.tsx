import { useState } from 'react'
import { Plus } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import { useToast } from '../components/ui/Toast'
import { classNames } from '../lib/format'
import { salesTeam, salesEnquiries } from '../data'
import { routingRules, initials } from '../data/sales'

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={classNames('inline-flex h-5 w-9 items-center rounded-full transition-colors', on ? 'bg-navy-800' : 'bg-hair')}
    >
      <span className={classNames('h-4 w-4 rounded-full bg-white shadow transition-transform', on ? 'translate-x-4' : 'translate-x-0.5')} />
    </button>
  )
}

export default function Salespersons() {
  const toast = useToast()
  const [team, setTeam] = useState(salesTeam.map((s) => ({ ...s })))

  const setActive = (id: string, v: boolean) => {
    setTeam((t) => t.map((s) => (s.id === id ? { ...s, active: v } : s)))
    toast(v ? 'Enabled' : 'Disabled')
  }
  const setFallback = (id: string, v: boolean) => {
    setTeam((t) => t.map((s) => ({ ...s, fallback: s.id === id ? v : v ? false : s.fallback })))
    toast('Fallback updated')
  }

  return (
    <div className="animate-fade">
      <PageHeader
        title="Salespersons"
        subtitle="People who receive routed enquiries. Disable to stop new assignments; the fallback person receives enquiries with no matching rule."
        actions={<button className="btn-primary" onClick={() => toast('Add salesperson (demo)')}><Plus size={16} /> Add salesperson</button>}
      />

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th className="th">Name</th><th className="th">Contact</th><th className="th">Industries routed</th>
              <th className="th text-right">Open</th><th className="th">Fallback</th><th className="th">Active</th>
            </tr>
          </thead>
          <tbody>
            {team.map((s) => {
              const industries = routingRules.filter((r) => r.salespersonId === s.id && r.active).map((r) => r.industry)
              const open = salesEnquiries.filter((e) => e.salesperson === s.name && !['Closed'].includes(e.status)).length
              return (
                <tr key={s.id} className="border-t border-hair">
                  <td className="td">
                    <div className="flex items-center gap-2.5">
                      <span className="h-8 w-8 rounded-full bg-navy text-white grid place-items-center text-2xs font-bold">{initials(s.name)}</span>
                      <div>
                        <p className="font-semibold text-ink">{s.name}</p>
                        <p className="text-2xs text-ink-soft">Vertical Sales Executive</p>
                      </div>
                    </div>
                  </td>
                  <td className="td"><p className="text-ink">{s.email}</p><p className="text-2xs text-ink-soft">{s.phone}</p></td>
                  <td className="td">
                    <div className="flex flex-wrap gap-1">
                      {industries.length ? industries.map((n) => (
                        <span key={n} className="chip bg-[#eceff4] text-[#5a6578] border-[#dde2ea]">{n}</span>
                      )) : <span className="text-ink-soft">—</span>}
                    </div>
                  </td>
                  <td className="td text-right tabular-nums font-semibold">{open}</td>
                  <td className="td"><Toggle on={s.fallback} onChange={(v) => setFallback(s.id, v)} /></td>
                  <td className="td"><Toggle on={s.active} onChange={(v) => setActive(s.id, v)} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
