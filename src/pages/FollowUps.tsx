import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Phone, FileText, PencilRuler, MapPin, Mail, CheckCircle2, Check } from 'lucide-react'
import { followUps, CURRENT_USER } from '../data'
import type { FollowUp, FollowUpType } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import EmptyState from '../components/ui/EmptyState'
import { useToast } from '../components/ui/Toast'
import { classNames } from '../lib/format'

const TODAY = new Date('2026-12-15')

const typeIcon: Record<FollowUpType, any> = {
  Call: Phone,
  Offer: FileText,
  Drawing: PencilRuler,
  Visit: MapPin,
  Email: Mail,
  Approval: CheckCircle2,
}

function dayDiff(due: string): number {
  const d = new Date(due)
  return Math.round((d.getTime() - TODAY.getTime()) / 86_400_000)
}

function agingLabel(due: string): { text: string; tone: string } {
  const diff = dayDiff(due)
  if (diff < 0) return { text: `${Math.abs(diff)}d overdue`, tone: 'text-brand-red' }
  if (diff === 0) return { text: 'Due today', tone: 'text-brand-orange' }
  if (diff === 1) return { text: 'Due tomorrow', tone: 'text-ink-soft' }
  return { text: `In ${diff} days`, tone: 'text-ink-soft' }
}

function fmtDate(due: string): string {
  return new Date(due).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function FollowUps() {
  const navigate = useNavigate()
  const toast = useToast()
  const [scope, setScope] = useState<'Everyone' | 'Mine'>('Everyone')
  const [done, setDone] = useState<Set<string>>(new Set())

  const visible = useMemo(() => {
    const base = scope === 'Mine' ? followUps.filter((f) => f.owner === CURRENT_USER) : followUps
    return base.filter((f) => !done.has(f.id))
  }, [scope, done])

  const groups = useMemo(() => {
    const overdue = visible.filter((f) => dayDiff(f.due) < 0).sort((a, b) => (a.due < b.due ? -1 : 1))
    const today = visible.filter((f) => dayDiff(f.due) === 0)
    const upcoming = visible.filter((f) => dayDiff(f.due) > 0).sort((a, b) => (a.due < b.due ? -1 : 1))
    return [
      { key: 'Overdue', rows: overdue, tone: 'text-brand-red' },
      { key: 'Due today', rows: today, tone: 'text-brand-orange' },
      { key: 'Upcoming', rows: upcoming, tone: 'text-ink' },
    ].filter((g) => g.rows.length > 0)
  }, [visible])

  const complete = (f: FollowUp) => {
    setDone((prev) => new Set(prev).add(f.id))
    toast(`"${f.title}" marked done`)
  }

  const overdueCount = followUps.filter((f) => dayDiff(f.due) < 0 && !done.has(f.id)).length

  return (
    <div className="animate-fade">
      <PageHeader
        title="Follow-ups"
        subtitle="Tasks across all leads – calls to make, offers to send, drawings to review."
        actions={
          <>
            <div className="flex items-center gap-1 bg-canvas rounded-lg p-0.5">
              {(['Everyone', 'Mine'] as const).map((s) => (
                <button key={s} onClick={() => setScope(s)}
                  className={classNames('text-sm font-semibold px-3.5 py-1.5 rounded-md transition-colors',
                    scope === s ? 'bg-brand-blue text-white shadow-sm' : 'text-ink-soft hover:text-ink')}>{s}</button>
              ))}
            </div>
            <button className="btn-primary" onClick={() => toast('New follow-up (demo)')}><Plus size={16} /> New Follow-up</button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Open Follow-ups" value={visible.length} tone="blue" />
        <StatCard label="Overdue" value={overdueCount} tone="red" />
        <StatCard label="Due Today" value={followUps.filter((f) => dayDiff(f.due) === 0 && !done.has(f.id)).length} tone="orange" />
        <StatCard label="Completed" value={done.size} tone="green" />
      </div>

      <div className="space-y-4">
        {groups.map((g) => (
          <section key={g.key} className="card overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-hair">
              <h2 className={classNames('font-bold text-[15px]', g.tone)}>{g.key}</h2>
              <span className="chip bg-slate-100 text-ink-soft">{g.rows.length}</span>
            </div>
            <div className="divide-y divide-hair">
              {g.rows.map((f) => {
                const Icon = typeIcon[f.type]
                const aging = agingLabel(f.due)
                return (
                  <div key={f.id} className="flex items-center gap-3 px-4 py-3 hover:bg-canvas/50 group">
                    <button
                      onClick={() => complete(f)}
                      className="h-5 w-5 rounded-md border-2 border-hair hover:border-brand-green flex items-center justify-center text-transparent hover:text-brand-green transition-colors shrink-0"
                      title="Mark done"
                    >
                      <Check size={13} />
                    </button>
                    <span className="h-8 w-8 rounded-lg bg-canvas text-ink-soft flex items-center justify-center shrink-0">
                      <Icon size={15} />
                    </span>
                    <button onClick={() => navigate('/leads')} className="flex-1 min-w-0 text-left">
                      <p className="text-sm font-semibold text-ink truncate">{f.title}</p>
                      <p className="text-2xs text-ink-soft truncate">
                        <span className="font-mono">{f.lead}</span> · {f.company} · {f.vertical}
                      </p>
                    </button>
                    <div className="hidden sm:flex items-center gap-2.5 shrink-0">
                      <div className="h-7 w-7 rounded-full bg-navy text-white flex items-center justify-center text-2xs font-bold" title={f.owner}>
                        {f.owner.split(' ').map((n) => n[0]).join('')}
                      </div>
                      <span className="text-sm text-ink-soft w-[92px]">{f.owner}</span>
                    </div>
                    <span className="text-sm text-ink-soft w-[96px] text-right hidden md:block">{fmtDate(f.due)}</span>
                    <span className={classNames('text-sm font-semibold w-[92px] text-right shrink-0', aging.tone)}>{aging.text}</span>
                  </div>
                )
              })}
            </div>
          </section>
        ))}

        {groups.length === 0 && (
          <div className="card">
            <EmptyState title="All caught up! 🎉" hint={scope === 'Mine' ? 'You have no open follow-ups.' : 'No open follow-ups across the team.'} />
          </div>
        )}
      </div>
    </div>
  )
}
