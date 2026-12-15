import { useNavigate } from 'react-router-dom'
import { AlertTriangle, ChevronRight } from 'lucide-react'
import { alerts } from '../../data'
import CardShell from './CardShell'
import { classNames } from '../../lib/format'

const prio: Record<string, string> = {
  High: 'bg-brand-red/10 text-brand-red',
  Medium: 'bg-brand-orange/10 text-[#B7791F]',
  Low: 'bg-brand-green/10 text-brand-green',
}

export default function AlertsPanel() {
  const navigate = useNavigate()
  return (
    <CardShell
      title="Alerts & Action Required"
      icon={<AlertTriangle size={18} className="text-brand-red" />}
      action={
        <button onClick={() => navigate('/tasks')} className="text-xs font-semibold text-brand-blue flex items-center gap-0.5 hover:underline">
          View All <ChevronRight size={13} />
        </button>
      }
      bodyClass="!p-0"
    >
      <div className="divide-y divide-hair">
        {alerts.map((a) => (
          <button
            key={a.id}
            onClick={() => navigate('/tasks')}
            className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-canvas/70 text-left"
          >
            <span className={classNames('chip w-[62px] justify-center shrink-0', prio[a.priority])}>{a.priority}</span>
            <span className="flex-1 text-[13px] text-ink truncate">{a.text}</span>
            <span className="text-2xs text-ink-soft shrink-0">{a.age}</span>
          </button>
        ))}
      </div>
    </CardShell>
  )
}
