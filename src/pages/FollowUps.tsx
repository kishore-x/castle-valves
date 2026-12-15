import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Phone, FileText, PencilRuler, MapPin, Mail, CheckCircle2, Check } from 'lucide-react'
import { followUps, CURRENT_USER, createRecord, deleteRecord } from '../data'
import type { FollowUp, FollowUpType } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import EmptyState from '../components/ui/EmptyState'
import Modal from '../components/ui/Modal'
import { Labeled } from './Customers'
import { useToast } from '../components/ui/Toast'
import { classNames } from '../lib/format'
import { writeErrorMessage } from '../lib/errors'
import WriteOnly from '../components/ui/WriteOnly'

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
  const [addOpen, setAddOpen] = useState(false)
  const [version, setVersion] = useState(0)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ title: '', lead: 'LD-0001', company: '', vertical: 'HVAC & Building Services', owner: CURRENT_USER, due: '2026-12-16', type: 'Call' as FollowUpType })

  const visible = useMemo(() => {
    const base = scope === 'Mine' ? followUps.filter((f) => f.owner === CURRENT_USER) : followUps
    return base.filter((f) => !done.has(f.id))
  }, [scope, done, version])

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

  const complete = async (f: FollowUp) => {
    try {
      await deleteRecord('follow_ups', f.id)
      const idx = followUps.findIndex((x) => x.id === f.id)
      if (idx !== -1) followUps.splice(idx, 1)
      setDone((prev) => new Set(prev).add(f.id))
      setVersion((v) => v + 1)
      toast(`"${f.title}" marked done`)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not update — check connection'), 'error')
    }
  }

  async function handleCreate() {
    if (!form.title.trim() || !form.company.trim()) return toast('Title and company are required', 'info')
    setSaving(true)
    try {
      const created = await createRecord<FollowUp>('follow_ups', {
        id: `FU-${Date.now()}`,
        title: form.title.trim(),
        lead: form.lead.trim() || 'LD-0001',
        company: form.company.trim(),
        vertical: form.vertical,
        owner: form.owner,
        due: form.due || '2026-12-16',
        type: form.type,
      })
      followUps.unshift(created)
      setVersion((v) => v + 1)
      setForm({ title: '', lead: 'LD-0001', company: '', vertical: 'HVAC & Building Services', owner: CURRENT_USER, due: '2026-12-16', type: 'Call' })
      setAddOpen(false)
      toast('Follow-up created')
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not save — check connection'), 'error')
    } finally {
      setSaving(false)
    }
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
            <WriteOnly><button className="btn-primary" onClick={() => setAddOpen(true)}><Plus size={16} /> New Follow-up</button></WriteOnly>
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

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="New Follow-up"
        footer={<><button className="btn-ghost" onClick={() => setAddOpen(false)}>Cancel</button><button className="btn-primary disabled:opacity-50" disabled={saving} onClick={handleCreate}>{saving ? 'Saving…' : 'Create Follow-up'}</button></>}>
        <div className="space-y-3.5">
          <Labeled label="Action / Title *"><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Call consultant for approval" /></Labeled>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Company *"><input className="input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company name" /></Labeled>
            <Labeled label="Lead ID"><input className="input" value={form.lead} onChange={(e) => setForm({ ...form, lead: e.target.value })} placeholder="LD-0001" /></Labeled>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Labeled label="Type"><select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as FollowUpType })}><option>Call</option><option>Offer</option><option>Drawing</option><option>Visit</option><option>Email</option><option>Approval</option></select></Labeled>
            <Labeled label="Owner"><input className="input" value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} /></Labeled>
            <Labeled label="Due Date"><input type="date" className="input" value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} /></Labeled>
          </div>
        </div>
      </Modal>
    </div>
  )
}
