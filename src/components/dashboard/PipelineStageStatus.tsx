import { useNavigate } from 'react-router-dom'
import { GitBranch } from 'lucide-react'
import { crmLeads, inr } from '../../data/sales'
import CardShell from './CardShell'

// Open-pipeline stages, in order, with a colour each.
const STAGES: { name: string; color: string }[] = [
  { name: 'Lead', color: '#1769D2' },
  { name: 'Contacted', color: '#2E8FD6' },
  { name: 'Qualified', color: '#0E9E8F' },
  { name: 'Quotation', color: '#F59E0B' },
  { name: 'Negotiation', color: '#7C5CDB' },
  { name: 'Won', color: '#16A36A' },
]

export default function PipelineStageStatus() {
  const navigate = useNavigate()
  const rows = STAGES.map((s) => {
    const leads = crmLeads.filter((l) => l.stage === s.name)
    return { ...s, count: leads.length, value: leads.reduce((n, l) => n + (l.value || 0), 0) }
  })
  const max = Math.max(1, ...rows.map((r) => r.count))

  return (
    <CardShell
      title="Pipeline by stage"
      icon={<GitBranch size={18} className="text-brand-blue" />}
      action={
        <button onClick={() => navigate('/sales-pipeline')} className="text-xs font-semibold text-brand-blue hover:underline">
          Open pipeline
        </button>
      }
    >
      <div className="space-y-2.5">
        {rows.map((r) => (
          <button key={r.name} onClick={() => navigate('/sales-pipeline')} className="w-full group text-left">
            <div className="flex items-center justify-between text-[12.5px] mb-1">
              <span className="font-semibold text-ink">{r.name}</span>
              <span className="text-ink-soft tabular-nums">{r.count} · {inr(r.value)}</span>
            </div>
            <div className="h-2 rounded-full bg-[#eef1f5] overflow-hidden">
              <div
                className="h-full rounded-full transition-all group-hover:brightness-110"
                style={{ width: `${Math.max(6, (r.count / max) * 100)}%`, background: r.color }}
              />
            </div>
          </button>
        ))}
      </div>
    </CardShell>
  )
}
