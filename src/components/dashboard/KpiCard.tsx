import { useNavigate } from 'react-router-dom'
import {
  BarChart3,
  Target,
  Handshake,
  GitBranch,
  Mail,
  ShieldCheck,
  Clock,
  XCircle,
  FileText,
  ShoppingCart,
  TrendingUp,
  TrendingDown,
} from 'lucide-react'
import type { Kpi } from '../../data'
import { classNames } from '../../lib/format'
import ProgressBar from '../ui/ProgressBar'

const iconMap: Record<string, any> = {
  bar: BarChart3,
  target: Target,
  handshake: Handshake,
  pipeline: GitBranch,
  mail: Mail,
  shield: ShieldCheck,
  clock: Clock,
  x: XCircle,
  file: FileText,
  cart: ShoppingCart,
}

const toneBg: Record<string, string> = {
  blue: 'bg-brand-blue/10 text-brand-blue',
  green: 'bg-brand-green/10 text-brand-green',
  orange: 'bg-brand-orange/10 text-brand-orange',
  purple: 'bg-brand-purple/10 text-brand-purple',
  cyan: 'bg-brand-cyan/10 text-brand-cyan',
  red: 'bg-brand-red/10 text-brand-red',
  grey: 'bg-slate-100 text-slate-500',
}

export default function KpiCard({ kpi, compact = false }: { kpi: Kpi; compact?: boolean }) {
  const navigate = useNavigate()
  const Icon = iconMap[kpi.icon] ?? BarChart3
  return (
    <button
      onClick={() => navigate(kpi.to)}
      className="card text-left px-4 py-3.5 hover:shadow-pop hover:-translate-y-0.5 transition-all group"
    >
      <div className="flex items-start gap-3">
        <div className={classNames('h-11 w-11 rounded-xl flex items-center justify-center shrink-0', toneBg[kpi.color])}>
          <Icon size={compact ? 19 : 21} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-1">
            <p className="text-[11.5px] font-semibold text-ink-soft truncate">{kpi.label}</p>
            {kpi.sub && kpi.progress && <span className="text-xs font-bold text-brand-green shrink-0">{kpi.sub}</span>}
          </div>
          <p className={classNames('font-extrabold text-ink mt-0.5 whitespace-nowrap', compact ? 'text-lg' : 'text-[22px]')}>{kpi.value}</p>
          {kpi.delta && (
            <p
              className={classNames(
                'text-[11.5px] font-semibold mt-0.5 flex items-center gap-1',
                kpi.deltaDir === 'down' ? 'text-brand-red' : 'text-brand-green'
              )}
            >
              {kpi.deltaDir === 'down' ? <TrendingDown size={13} /> : <TrendingUp size={13} />}
              {kpi.delta}
            </p>
          )}
          {kpi.sub && !kpi.progress && <p className="text-[11.5px] text-ink-soft mt-0.5">{kpi.sub}</p>}
        </div>
      </div>
      {kpi.progress && (
        <div className="mt-2.5">
          <ProgressBar value={kpi.progress} tone="green" />
        </div>
      )}
    </button>
  )
}
