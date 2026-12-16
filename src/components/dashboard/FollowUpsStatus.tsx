import { useNavigate } from 'react-router-dom'
import { CalendarClock } from 'lucide-react'
import { crmLeads, getAccount, spName, dayDiff, dueTxt } from '../../data/sales'
import CardShell from './CardShell'

interface Task {
  id: string
  text: string
  dueAt?: string
  account: string
  owner: string
  diff: number | null
}

export default function FollowUpsStatus() {
  const navigate = useNavigate()

  // Open follow-up tasks across all CRM leads, computed live.
  const tasks: Task[] = crmLeads.flatMap((l) =>
    l.activities
      .filter((a) => a.type === 'task' && !a.done)
      .map((a) => ({
        id: a.id,
        text: a.text,
        dueAt: a.dueAt,
        account: getAccount(l.accountId)?.name ?? l.accountId,
        owner: spName(l.ownerId),
        diff: dayDiff(a.dueAt),
      })),
  )

  const overdue = tasks.filter((t) => t.diff != null && t.diff < 0).length
  const dueToday = tasks.filter((t) => t.diff === 0).length
  const upcoming = tasks.filter((t) => t.diff != null && t.diff > 0).length

  const soonest = [...tasks]
    .sort((a, b) => (a.diff ?? 1e9) - (b.diff ?? 1e9))
    .slice(0, 4)

  return (
    <CardShell
      title="Follow-ups status"
      icon={<CalendarClock size={18} className="text-brand-blue" />}
      action={
        <button onClick={() => navigate('/follow-ups')} className="text-xs font-semibold text-brand-blue hover:underline">
          View all
        </button>
      }
      bodyClass="!p-0"
    >
      <div className="grid grid-cols-3 divide-x divide-hair border-b border-hair">
        <Cell label="Overdue" value={overdue} tone="text-brand-red" />
        <Cell label="Due today" value={dueToday} tone="text-brand-orange" />
        <Cell label="Upcoming" value={upcoming} tone="text-ink" />
      </div>
      <div className="divide-y divide-hair">
        {soonest.length ? soonest.map((t) => (
          <button key={t.id} onClick={() => navigate('/follow-ups')} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-canvas/70 text-left">
            <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${t.diff != null && t.diff < 0 ? 'bg-brand-red' : t.diff === 0 ? 'bg-brand-orange' : 'bg-brand-blue'}`} />
            <span className="flex-1 min-w-0">
              <span className="block text-[13px] font-medium text-ink truncate">{t.text}</span>
              <span className="block text-2xs text-ink-soft truncate">{t.account} · {t.owner}</span>
            </span>
            <span className={`text-2xs shrink-0 ${t.diff != null && t.diff < 0 ? 'text-brand-red font-semibold' : 'text-ink-soft'}`}>{dueTxt(t.dueAt)}</span>
          </button>
        )) : (
          <p className="px-4 py-6 text-center text-sm text-ink-soft">No open follow-ups.</p>
        )}
      </div>
    </CardShell>
  )
}

function Cell({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="px-3 py-3 text-center">
      <p className={`text-[26px] font-extrabold leading-none ${tone}`}>{value}</p>
      <p className="text-2xs text-ink-soft mt-1.5">{label}</p>
    </div>
  )
}
