import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, CalendarDays } from 'lucide-react'
import PageHeader, { KpiStrip } from '../components/ui/PageHeader'
import StatusBadge from '../components/ui/StatusBadge'
import Modal from '../components/ui/Modal'
import { Labeled } from './Customers'
import { useToast } from '../components/ui/Toast'
import { classNames } from '../lib/format'
import { createRecord } from '../data'
import { writeErrorMessage } from '../lib/errors'
import WriteOnly from '../components/ui/WriteOnly'
import {
  crmLeads as seedLeads, crmStages, type CrmStage, type CrmLead,
  accounts, contacts, salesTeam, verticals, getAccount, spName, inr, leadValue, dayDiff, dueTxt,
} from '../data/sales'

type Mode = 'board' | 'list' | 'vertical'

function nextTaskOf(l: CrmLead) {
  return l.activities.filter((a) => a.type === 'task' && !a.done).sort((a, b) => (a.dueAt ?? '') < (b.dueAt ?? '') ? -1 : 1)[0]
}
function accName(id: string) {
  return getAccount(id)?.name ?? id
}
function contactName(id: string) {
  return contacts.find((c) => c.id === id)?.name ?? ''
}

function StagePill({ stage }: { stage: string }) {
  const tone = stage === 'Won' ? 'green' : stage === 'Lost' ? 'red' : stage === 'Negotiation' || stage === 'Quotation' ? 'blue' : 'orange'
  return <StatusBadge status={stage} tone={tone as any} />
}

export default function SalesPipeline() {
  const navigate = useNavigate()
  const toast = useToast()
  const [mode, setMode] = useState<Mode>('board')
  const [leads, setLeads] = useState<CrmLead[]>(seedLeads.map((l) => ({ ...l })))
  const [addOpen, setAddOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ title: '', accountId: accounts[0]?.id ?? 'ACC-1', vertical: verticals[0] ?? 'HVAC & Building Services', value: '', ownerId: salesTeam[0]?.id ?? 'SP-1' })
  const [q, setQ] = useState('')
  const [vertical, setVertical] = useState('')
  const [owner, setOwner] = useState('')
  const [dragId, setDragId] = useState<string | null>(null)
  const [overStage, setOverStage] = useState<string | null>(null)

  const filtered = useMemo(
    () =>
      leads.filter((l) => {
        if (vertical && l.vertical !== vertical) return false
        if (owner && l.ownerId !== owner) return false
        if (q) {
          const hay = `${l.id} ${l.title} ${accName(l.accountId)} ${contactName(l.contactId)}`.toLowerCase()
          if (!hay.includes(q.toLowerCase())) return false
        }
        return true
      }),
    [leads, vertical, owner, q]
  )

  const sum = useMemo(() => {
    const open = leads.filter((l) => leadValue(l.stage))
    const tasks = leads.flatMap((l) => l.activities.filter((a) => a.type === 'task' && !a.done))
    return {
      openLeads: open.length,
      openValue: open.reduce((n, l) => n + l.value, 0),
      won: leads.filter((l) => l.stage === 'Won').length,
      wonValue: leads.filter((l) => l.stage === 'Won').reduce((n, l) => n + l.value, 0),
      lost: leads.filter((l) => l.stage === 'Lost').length,
      tasksOpen: tasks.length,
      tasksOverdue: tasks.filter((t) => (dayDiff(t.dueAt) ?? 1) < 0).length,
    }
  }, [leads])

  const move = async (id: string, stage: CrmStage) => {
    const target = leads.find((l) => l.id === id)
    if (!target) return
    const updated: CrmLead = { ...target, stage }
    try {
      await createRecord<CrmLead>('crm_leads', updated)
      setLeads((ls) => ls.map((l) => (l.id === id ? updated : l)))
      const seed = seedLeads.find((l) => l.id === id)
      if (seed) seed.stage = stage
      toast(`Moved to ${stage}`)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not move lead — check connection'), 'error')
    }
  }

  async function handleCreate() {
    if (!form.title.trim()) return toast('Lead title is required', 'info')
    setSaving(true)
    try {
      const created = await createRecord<CrmLead>('crm_leads', {
        id: `LD-${Date.now()}`,
        title: form.title.trim(),
        accountId: form.accountId,
        contactId: contacts.find((c) => c.accountId === form.accountId)?.id ?? contacts[0]?.id ?? '',
        stage: 'Lead',
        vertical: form.vertical,
        source: 'Direct',
        value: Number(form.value) || 0,
        ownerId: form.ownerId,
        createdAt: new Date().toISOString().slice(0, 10),
        enquiryIds: [],
        activities: [{ id: `A-${Date.now()}`, type: 'system', text: 'Lead created', by: 'S. Kumar', at: 'just now' }],
      })
      seedLeads.unshift(created)
      setLeads((ls) => [created, ...ls])
      setForm({ title: '', accountId: accounts[0]?.id ?? 'ACC-1', vertical: verticals[0] ?? 'HVAC & Building Services', value: '', ownerId: salesTeam[0]?.id ?? 'SP-1' })
      setAddOpen(false)
      toast(`Lead "${created.title}" created`)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not save — check connection'), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="animate-fade">
      <PageHeader title="Pipeline & Leads" subtitle="Track enquiries, manage your sales pipeline and convert opportunities to orders." />

      <KpiStrip
        items={[
          { label: 'Open Leads', value: sum.openLeads, sub: `${accounts.length} accounts · ${contacts.length} contacts` },
          { label: 'Pipeline Value', value: inr(sum.openValue), sub: 'Estimated, where entered' },
          { label: 'Won', value: sum.won, sub: inr(sum.wonValue) },
          { label: 'Lost', value: sum.lost, sub: 'Reasons logged per lead' },
          { label: 'Follow-ups', value: sum.tasksOpen, sub: sum.tasksOverdue ? `${sum.tasksOverdue} overdue` : 'None overdue', subRed: sum.tasksOverdue > 0, onClick: () => navigate('/follow-ups') },
        ]}
      />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-4 mb-4">
        <div className="flex items-center gap-5 border-b border-hair -mb-px">
          {(['board', 'list', 'vertical'] as Mode[]).map((m) => (
            <button key={m} onClick={() => setMode(m)} className={classNames('utab', mode === m && 'utab-active')}>
              {m === 'board' ? 'Board' : m === 'list' ? 'List' : 'By Vertical'}
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#444]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search lead, company, contact..." className="input pl-10" />
        </div>
        <select value={vertical} onChange={(e) => setVertical(e.target.value)} className="input w-auto min-w-[160px]">
          <option value="">All Verticals</option>
          {verticals.map((v) => <option key={v} value={v}>{v}</option>)}
        </select>
        <select value={owner} onChange={(e) => setOwner(e.target.value)} className="input w-auto min-w-[150px]">
          <option value="">All Salespeople</option>
          {salesTeam.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <WriteOnly><button className="btn-primary ml-auto" onClick={() => setAddOpen(true)}><Plus size={16} /> New Lead</button></WriteOnly>
      </div>

      {/* Board */}
      {mode === 'board' && (
        <div className="grid grid-flow-col auto-cols-[225px] overflow-x-auto border-l border-hair">
          {crmStages.map((s) => {
            const ls = filtered.filter((l) => l.stage === s)
            const val = ls.reduce((n, l) => n + l.value, 0)
            return (
              <div
                key={s}
                onDragOver={(e) => { e.preventDefault(); setOverStage(s) }}
                onDragLeave={() => setOverStage((x) => (x === s ? null : x))}
                onDrop={() => { if (dragId) { const l = leads.find((x) => x.id === dragId); if (l && l.stage !== s) move(dragId, s) } setOverStage(null); setDragId(null) }}
                className={classNames('border-r border-hair min-h-[520px]', overStage === s ? 'bg-[#f6f8fb]' : 'bg-white')}
              >
                <div className="flex items-start gap-2 bg-[#f3f4f6] px-3.5 py-4 min-h-[52px]">
                  <span className="font-bold text-ink text-[14.5px] flex-1">{s}</span>
                  <span className="text-[13px] text-ink whitespace-nowrap">{ls.length} · {inr(val)}</span>
                </div>
                <div className="p-2.5 space-y-2.5">
                  {ls.map((l) => {
                    const nt = nextTaskOf(l)
                    const late = nt && (dayDiff(nt.dueAt) ?? 1) < 0
                    return (
                      <div
                        key={l.id}
                        draggable
                        onDragStart={() => setDragId(l.id)}
                        onDragEnd={() => setDragId(null)}
                        onClick={() => navigate(`/sales-pipeline/${l.id}`)}
                        className={classNames('rounded-[5px] border border-hair bg-white p-3 shadow-card cursor-pointer hover:border-[#c9ced6]', dragId === l.id && 'opacity-40')}
                      >
                        <p className="text-2xs text-ink-soft">{l.id}</p>
                        <p className="font-bold text-ink text-sm mt-1 leading-tight">{accName(l.accountId)}</p>
                        <p className="text-[13px] text-ink-soft mt-0.5 leading-snug">{l.title}</p>
                        <span className="inline-block mt-2 rounded bg-[#f1f2f4] text-ink text-2xs font-semibold px-2.5 py-0.5">{l.vertical}</span>
                        {nt && (
                          <div className={classNames('flex items-center gap-1.5 mt-3 text-[13px]', late ? 'text-brand-red font-semibold' : 'text-ink')}>
                            <CalendarDays size={14} /> {dueTxt(nt.dueAt)}
                          </div>
                        )}
                      </div>
                    )
                  })}
                  {!ls.length && <p className="text-2xs text-ink-soft px-1 py-2">—</p>}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* List */}
      {mode === 'list' && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">Lead</th><th className="th">Account / contact</th><th className="th">Vertical</th><th className="th">Owner</th>
                <th className="th">Stage</th><th className="th text-right">Value</th><th className="th">Next follow-up</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => {
                const nt = nextTaskOf(l)
                return (
                  <tr key={l.id} onClick={() => navigate(`/sales-pipeline/${l.id}`)} className="border-t border-hair hover:bg-[#f1f4f9] cursor-pointer">
                    <td className="td"><p className="font-mono text-2xs text-ink-soft">{l.id}</p><p className="font-semibold text-ink">{l.title}</p></td>
                    <td className="td"><p className="font-semibold text-ink">{accName(l.accountId)}</p><p className="text-2xs text-ink-soft">{contactName(l.contactId)}</p></td>
                    <td className="td whitespace-nowrap">{l.vertical}</td>
                    <td className="td whitespace-nowrap">{spName(l.ownerId)}</td>
                    <td className="td"><StagePill stage={l.stage} /></td>
                    <td className="td text-right tabular-nums whitespace-nowrap">{inr(l.value)}</td>
                    <td className="td text-sm">{nt ? <><span>{nt.text.slice(0, 36)}</span><span className="block text-2xs text-ink-soft">{dueTxt(nt.dueAt)}</span></> : <span className="text-ink-soft">—</span>}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* By Vertical */}
      {mode === 'vertical' && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr><th className="th">Vertical</th><th className="th">Salesperson</th><th className="th text-right">Open leads</th><th className="th text-right">Open value</th><th className="th text-right">Won</th><th className="th"></th></tr>
            </thead>
            <tbody>
              {verticals.map((v) => {
                const vl = leads.filter((l) => l.vertical === v)
                const open = vl.filter((l) => leadValue(l.stage))
                const sp = salesTeam.find((s) => s.vertical === v)
                return (
                  <tr key={v} onClick={() => { setVertical(v); setMode('board') }} className="border-t border-hair hover:bg-[#f1f4f9] cursor-pointer">
                    <td className="td font-semibold text-ink">{v}</td>
                    <td className="td">{sp?.name ?? '—'}</td>
                    <td className="td text-right tabular-nums">{open.length}</td>
                    <td className="td text-right tabular-nums">{inr(open.reduce((n, l) => n + l.value, 0))}</td>
                    <td className="td text-right tabular-nums">{vl.filter((l) => l.stage === 'Won').length}</td>
                    <td className="td text-right text-2xs text-ink-soft">View board →</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="New Pipeline Lead"
        footer={<><button className="btn-ghost" onClick={() => setAddOpen(false)}>Cancel</button><button className="btn-primary disabled:opacity-50" disabled={saving} onClick={handleCreate}>{saving ? 'Saving…' : 'Create Lead'}</button></>}>
        <div className="space-y-3.5">
          <Labeled label="Requirement / Title *"><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. PICV & Balancing Valves for Tower B" /></Labeled>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Account"><select className="input" value={form.accountId} onChange={(e) => setForm({ ...form, accountId: e.target.value })}>{accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Labeled>
            <Labeled label="Vertical"><select className="input" value={form.vertical} onChange={(e) => setForm({ ...form, vertical: e.target.value })}>{verticals.map((v) => <option key={v} value={v}>{v}</option>)}</select></Labeled>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Est. Value (₹)"><input type="number" className="input" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="e.g. 2500000" /></Labeled>
            <Labeled label="Owner"><select className="input" value={form.ownerId} onChange={(e) => setForm({ ...form, ownerId: e.target.value })}>{salesTeam.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Labeled>
          </div>
        </div>
      </Modal>
    </div>
  )
}
