import { useNavigate } from 'react-router-dom'
import { Clock, Mail, CheckCircle2, PackageCheck, BellRing, FileText, ChevronRight } from 'lucide-react'
import { recentActivities } from '../../data'
import CardShell from './CardShell'

const iconFor: Record<string, { icon: any; color: string }> = {
  enquiry: { icon: Mail, color: 'text-brand-cyan bg-brand-cyan/10' },
  approval: { icon: CheckCircle2, color: 'text-brand-green bg-brand-green/10' },
  order: { icon: PackageCheck, color: 'text-brand-blue bg-brand-blue/10' },
  followup: { icon: BellRing, color: 'text-brand-orange bg-brand-orange/10' },
  quotation: { icon: FileText, color: 'text-brand-purple bg-brand-purple/10' },
}

export default function RecentActivities() {
  const navigate = useNavigate()
  return (
    <CardShell
      title="Recent Activities"
      icon={<Clock size={18} className="text-brand-blue" />}
      action={
        <button onClick={() => navigate('/communication')} className="text-xs font-semibold text-brand-blue flex items-center gap-0.5 hover:underline">
          View All <ChevronRight size={13} />
        </button>
      }
      bodyClass="!p-0"
    >
      <div className="divide-y divide-hair">
        {recentActivities.map((a, i) => {
          const cfg = iconFor[a.type]
          const Icon = cfg.icon
          return (
            <div key={i} className="flex items-center gap-3 px-4 py-2.5">
              <span className="text-2xs font-semibold text-ink-soft w-[58px] shrink-0">{a.time}</span>
              <span className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${cfg.color}`}>
                <Icon size={14} />
              </span>
              <span className="flex-1 text-[13px] text-ink truncate">{a.text}</span>
            </div>
          )
        })}
      </div>
    </CardShell>
  )
}
