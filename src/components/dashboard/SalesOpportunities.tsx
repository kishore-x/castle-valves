import { useNavigate } from 'react-router-dom'
import { Trophy, ChevronRight } from 'lucide-react'
import { topOpportunities } from '../../data'
import CardShell from './CardShell'
import StatusBadge from '../ui/StatusBadge'

const rankColors = ['bg-brand-orange', 'bg-slate-400', 'bg-amber-700', 'bg-brand-blue', 'bg-brand-purple']

export default function SalesOpportunities() {
  const navigate = useNavigate()
  return (
    <CardShell
      title="Top Sales Opportunities"
      icon={<Trophy size={18} className="text-brand-orange" />}
      action={
        <button onClick={() => navigate('/projects')} className="text-xs font-semibold text-brand-blue flex items-center gap-0.5 hover:underline">
          View All <ChevronRight size={13} />
        </button>
      }
      bodyClass="!p-0"
    >
      <div className="divide-y divide-hair">
        {topOpportunities.map((o) => (
          <button
            key={o.rank}
            onClick={() => navigate('/projects')}
            className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-canvas/70 text-left"
          >
            <span className={`h-6 w-6 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0 ${rankColors[o.rank - 1]}`}>
              {o.rank}
            </span>
            <span className="flex-1 text-[13px] font-medium text-ink truncate">{o.name}</span>
            <span className="text-[13px] font-bold text-ink shrink-0">{o.value}</span>
            <span className="shrink-0 w-[118px] flex justify-end">
              <StatusBadge status={o.status} tone={o.tone} />
            </span>
          </button>
        ))}
      </div>
    </CardShell>
  )
}
