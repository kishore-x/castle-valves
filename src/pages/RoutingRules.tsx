import { useState } from 'react'
import { Plus, Shield, Info } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import { useToast } from '../components/ui/Toast'
import { classNames } from '../lib/format'
import { routingRules, fallbackPerson, salesEnquiries } from '../data/sales'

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

export default function RoutingRules() {
  const toast = useToast()
  const [rules, setRules] = useState(routingRules.map((r) => ({ ...r })))

  return (
    <div className="animate-fade">
      <PageHeader
        title="Industry routing rules"
        subtitle='The AI identifies the industry; these rules decide who receives the enquiry. Low-confidence or "Unclassified" industries always go to manual review.'
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <section className="card">
          <div className="flex items-center justify-between px-4 py-3 border-b border-hair">
            <h2 className="font-bold text-ink text-[15px]">Routing rules</h2>
            <button className="btn-ghost h-8 !text-[13px]" onClick={() => toast('Add rule (demo)')}><Plus size={14} /> Add rule</button>
          </div>
          <table className="w-full">
            <thead>
              <tr><th className="th">Industry</th><th className="th">Salesperson</th><th className="th text-right">Priority</th><th className="th">Active</th></tr>
            </thead>
            <tbody>
              {rules.map((r) => (
                <tr key={r.id} className="border-t border-hair">
                  <td className="td font-semibold text-ink">{r.industry}</td>
                  <td className="td">{r.salesperson}</td>
                  <td className="td text-right tabular-nums">{r.priority}</td>
                  <td className="td">
                    <Toggle on={r.active} onChange={(v) => { setRules((rs) => rs.map((x) => (x.id === r.id ? { ...x, active: v } : x))); toast(v ? 'Rule enabled' : 'Rule disabled') }} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="space-y-4">
          <section className="card">
            <div className="px-4 py-3 border-b border-hair flex items-center gap-2">
              <Shield size={16} className="text-navy-800" />
              <h2 className="font-bold text-ink text-[15px]">Fallback & manual review</h2>
            </div>
            <div className="p-4 space-y-3 text-sm">
              <div className="flex items-start gap-2.5 rounded-md bg-[#eef1f5] border border-[#d9dfe7] px-3.5 py-2.5 text-[12.5px] text-[#34465c]">
                <Info size={15} className="mt-px shrink-0" />
                <p>Enquiries with no matching rule, or with industry confidence below 70%, are sent to the <strong>manual review queue</strong> in Sales Assignments — no CRM lead or customer email is created until a human decides.</p>
              </div>
              <div className="flex items-center justify-between rounded-md border border-hair px-3.5 py-3">
                <div>
                  <p className="text-2xs font-semibold uppercase tracking-wide text-ink-soft">Fallback salesperson</p>
                  <p className="font-semibold text-ink mt-0.5">{fallbackPerson.name}</p>
                </div>
                <p className="text-2xs text-ink-soft">{fallbackPerson.email}</p>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="px-4 py-3 border-b border-hair"><h2 className="font-bold text-ink text-[15px]">Live routing (this period)</h2></div>
            <div className="p-4 space-y-2">
              {rules.map((r) => {
                const n = salesEnquiries.filter((e) => e.industry === r.industry).length
                return (
                  <div key={r.id} className="grid grid-cols-[1fr_auto] items-center gap-3 text-sm">
                    <span className="text-ink-soft truncate">{r.industry}</span>
                    <span className="font-semibold text-ink tabular-nums">{n} → {r.salesperson.split(' ')[0]}</span>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
