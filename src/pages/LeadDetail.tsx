import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Building2, User, X, StickyNote, Phone, Users, CheckSquare, Cpu, Mail, Route as RouteIcon } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import StatusBadge from '../components/ui/StatusBadge'
import { useToast } from '../components/ui/Toast'
import { classNames } from '../lib/format'
import {
  getLead, getAccount, crmStages, type CrmStage, type ActivityType, type LeadActivity,
  contacts, salesTeam, inr, dueTxt,
} from '../data/sales'
import { getEnquiry, createRecord } from '../data'
import { crmLeads } from '../data/sales'
import { writeErrorMessage } from '../lib/errors'
import WriteOnly from '../components/ui/WriteOnly'

const ACT_ICON: Record<ActivityType, any> = {
  note: StickyNote, call: Phone, meeting: Users, task: CheckSquare, email: Mail, stage: RouteIcon, system: Cpu,
}
const ACT_LABEL: Record<ActivityType, string> = {
  note: 'Note', call: 'Call', meeting: 'Meeting', task: 'Follow-up', email: 'Email', stage: 'Stage', system: 'System',
}

export default function LeadDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const seed = id ? getLead(id) : undefined
  const [lead, setLead] = useState(seed ? { ...seed, activities: [...seed.activities] } : undefined)
  const [actType, setActType] = useState<ActivityType>('note')
  const [actText, setActText] = useState('')
  const [actDue, setActDue] = useState('')
  const [reqTitle, setReqTitle] = useState(lead?.title ?? '')
  const [reqValue, setReqValue] = useState(String(lead?.value ?? 0))

  if (!lead) {
    return (
      <div className="animate-fade">
        <PageHeader title="Lead not found" />
        <button className="btn-ghost" onClick={() => navigate('/sales-pipeline')}><ArrowLeft size={15} /> Back to pipeline</button>
      </div>
    )
  }

  const account = getAccount(lead.accountId)
  const contact = contacts.find((c) => c.id === lead.contactId)
  const cur = crmStages.indexOf(lead.stage)
  const linked = lead.enquiryIds.map((e) => getEnquiry(e)).filter(Boolean)

  async function persistLead(updated: typeof lead, msg: string) {
    if (!updated) return
    try {
      await createRecord('crm_leads', updated)
      setLead(updated)
      const idx = crmLeads.findIndex((x) => x.id === updated.id)
      if (idx >= 0) crmLeads[idx] = updated
      toast(msg)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not save — check connection'), 'error')
    }
  }

  const moveStage = (stage: CrmStage) => {
    if (!lead) return
    persistLead({ ...lead, stage }, `Stage → ${stage}`)
  }
  const addActivity = () => {
    if (!lead) return
    if (!actText.trim()) return toast('Write something first', 'info')
    const a: LeadActivity = {
      id: `A-${Date.now()}`, type: actType, text: actText.trim(), by: 'S. Kumar', at: 'just now',
      dueAt: actType === 'task' ? actDue || undefined : undefined, done: false,
    }
    setActText('')
    setActDue('')
    persistLead({ ...lead, activities: [...lead.activities, a] }, 'Activity logged')
  }
  const toggleTask = (aid: string) => {
    if (!lead) return
    persistLead({ ...lead, activities: lead.activities.map((a) => (a.id === aid ? { ...a, done: !a.done } : a)) }, 'Task updated')
  }

  const activities = [...lead.activities].reverse()

  return (
    <div className="animate-fade">
      <Link to="/sales-pipeline" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy-800 mb-3 hover:underline">
        <ArrowLeft size={15} /> Pipeline
      </Link>

      {/* Header + stepper */}
      <div className="card p-[18px] mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-ink-soft">{lead.id}</span>
          <StatusBadge status={lead.stage} tone={lead.stage === 'Won' ? 'green' : lead.stage === 'Lost' ? 'red' : lead.stage === 'Negotiation' || lead.stage === 'Quotation' ? 'blue' : 'orange'} />
          <span className="chip bg-[#eceff4] text-[#5a6578] border-[#dde2ea]">{lead.vertical}</span>
          <span className="text-2xs text-ink-soft">Source: {lead.source}</span>
          <span className="flex-1" />
          <span className="text-2xs text-ink-soft">Created {lead.createdAt}</span>
        </div>
        <h1 className="text-[18px] font-bold text-ink mt-1.5 tracking-[-0.01em]">{account?.name}</h1>
        <p className="text-sm text-ink-soft mt-0.5">{lead.title}</p>

        <div className="mt-3.5 flex rounded-md border border-hair overflow-hidden">
          {crmStages.map((s) => {
            const done = crmStages.indexOf(s) < cur && lead.stage !== 'Lost'
            const isCur = s === lead.stage
            return (
              <button
                key={s}
                onClick={() => s !== lead.stage && moveStage(s)}
                className={classNames(
                  'flex-1 border-r border-hair last:border-r-0 py-2.5 px-1.5 text-[12px] font-semibold transition-colors',
                  isCur
                    ? s === 'Lost' ? 'bg-brand-red text-white' : s === 'Won' ? 'bg-brand-green text-white' : 'bg-navy text-white'
                    : done ? 'bg-[#fbeee2] text-navy-800 hover:bg-[#f6e3d2]' : 'bg-white text-ink-soft hover:bg-[#eef1f5]'
                )}
              >
                {s}
              </button>
            )
          })}
        </div>
        {lead.stage === 'Lost' && lead.lostReason && (
          <div className="mt-3 flex items-start gap-2 rounded-md bg-[#fdeeee] border border-[#f2c9c9] px-3.5 py-2.5 text-[12.5px] text-[#7f1d1d]">
            <X size={15} className="mt-px shrink-0" /> Lost — {lead.lostReason}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 items-start">
        {/* Left */}
        <div className="space-y-4">
          <section className="card">
            <div className="flex items-center justify-between px-4 py-3 border-b border-hair">
              <h2 className="font-bold text-ink text-[15px]">Lead details</h2>
              <WriteOnly><button className="btn-ghost h-8 !text-[13px]" onClick={() => persistLead({ ...lead, title: reqTitle.trim() || lead.title, value: Number(reqValue) || 0 }, 'Lead saved')}>Save</button></WriteOnly>
            </div>
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[12px] font-semibold text-ink-soft mb-1">Requirement</label>
                <input className="input" value={reqTitle} onChange={(e) => setReqTitle(e.target.value)} />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-ink-soft mb-1">Estimated value (₹)</label>
                <input className="input tabular-nums" type="number" value={reqValue} onChange={(e) => setReqValue(e.target.value)} />
                <p className="text-2xs text-ink-soft mt-1">{inr(Number(reqValue) || 0)}</p>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-ink-soft mb-1">Expected close</label>
                <input className="input" type="date" defaultValue={lead.expectedClose ?? ''} />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-ink-soft mb-1">Owner</label>
                <select className="input" defaultValue={lead.ownerId}>
                  {salesTeam.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-ink-soft mb-1">Industry vertical</label>
                <input className="input" value={lead.vertical} disabled />
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <section className="card">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-hair">
                <Building2 size={15} className="text-navy-800" />
                <h2 className="font-bold text-ink text-[15px]">Account</h2>
                <span className="flex-1" />
                <Link to={`/accounts/${lead.accountId}`} className="text-xs font-semibold text-navy-800 hover:underline">Open →</Link>
              </div>
              <div className="p-4">
                <dl className="grid grid-cols-[90px_1fr] gap-y-2 gap-x-3 text-sm">
                  <dt className="text-[12px] text-ink-soft">Company</dt><dd className="font-semibold text-ink">{account?.name}</dd>
                  <dt className="text-[12px] text-ink-soft">Location</dt><dd className="text-ink">{[account?.city, account?.country].filter(Boolean).join(', ')}</dd>
                  <dt className="text-[12px] text-ink-soft">Website</dt><dd className="text-ink">{account?.website}</dd>
                </dl>
              </div>
            </section>
            <section className="card">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-hair">
                <User size={15} className="text-navy-800" />
                <h2 className="font-bold text-ink text-[15px]">Contact</h2>
              </div>
              <div className="p-4">
                <dl className="grid grid-cols-[70px_1fr] gap-y-2 gap-x-3 text-sm">
                  <dt className="text-[12px] text-ink-soft">Name</dt><dd className="font-semibold text-ink">{contact?.name}</dd>
                  <dt className="text-[12px] text-ink-soft">Email</dt><dd className="text-ink break-words">{contact?.email}</dd>
                  <dt className="text-[12px] text-ink-soft">Phone</dt><dd className="text-ink">{contact?.phone}</dd>
                </dl>
              </div>
            </section>
          </div>

          <section className="card">
            <div className="flex items-center justify-between px-4 py-3 border-b border-hair">
              <h2 className="font-bold text-ink text-[15px]">Linked enquiries</h2>
              <span className="text-2xs text-ink-soft">{linked.length}</span>
            </div>
            {linked.length ? (
              <table className="w-full">
                <thead><tr><th className="th">Enquiry</th><th className="th">Product</th><th className="th">Status</th></tr></thead>
                <tbody>
                  {linked.map((e) => e && (
                    <tr key={e.id} onClick={() => navigate(`/sales-enquiry/${e.id}`)} className="border-t border-hair hover:bg-[#f1f4f9] cursor-pointer">
                      <td className="td font-mono text-2xs text-ink-soft">{e.id}</td>
                      <td className="td font-semibold text-ink">{e.product}</td>
                      <td className="td"><StatusBadge status={e.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="px-4 py-5 text-sm text-ink-soft text-center">Created manually — no email enquiry.</p>
            )}
          </section>
        </div>

        {/* Right */}
        <div className="space-y-4">
          <section className="card">
            <div className="px-4 py-3 border-b border-hair"><h2 className="font-bold text-ink text-[15px]">Log activity</h2></div>
            <div className="p-4 space-y-3">
              <div className="flex rounded-md border border-hair overflow-hidden w-full">
                {(['note', 'call', 'meeting', 'task'] as ActivityType[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setActType(t)}
                    className={classNames('flex-1 py-2 text-[12.5px] font-semibold border-r border-hair last:border-r-0', actType === t ? 'bg-navy text-white' : 'bg-white text-ink-soft hover:bg-canvas')}
                  >
                    {ACT_LABEL[t]}
                  </button>
                ))}
              </div>
              <textarea className="input !h-auto py-2.5" rows={3} placeholder="What happened, or what needs to happen next?" value={actText} onChange={(e) => setActText(e.target.value)} />
              <div className="flex items-center gap-2">
                {actType === 'task' && (
                  <input type="date" className="input !h-9 w-auto" value={actDue} onChange={(e) => setActDue(e.target.value)} />
                )}
                <span className="flex-1" />
                <WriteOnly><button className="btn-primary" onClick={addActivity}>Add</button></WriteOnly>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="flex items-center justify-between px-4 py-3 border-b border-hair">
              <h2 className="font-bold text-ink text-[15px]">Activity</h2>
              <span className="text-2xs text-ink-soft">{lead.activities.length}</span>
            </div>
            <ul>
              {activities.map((a) => {
                const Icon = ACT_ICON[a.type]
                return (
                  <li key={a.id} className="grid grid-cols-[22px_1fr] gap-2.5 px-4 py-3 border-b border-hair last:border-b-0">
                    <span className={classNames('h-5 w-5 rounded-full grid place-items-center mt-0.5', a.type === 'task' ? 'bg-[#fff8dc] text-[#946200]' : a.by !== 'AI' && a.by !== 'System' ? 'bg-[#f1eefd] text-[#5b45c9]' : 'bg-[#eef1f5] text-[#34465c]')}>
                      <Icon size={11} />
                    </span>
                    <div>
                      <div className="text-[12.5px] text-ink">
                        {a.type === 'task' ? (
                          <label className="flex items-start gap-2 cursor-pointer">
                            <input type="checkbox" checked={a.done} onChange={() => toggleTask(a.id)} className="mt-0.5" />
                            <span className={a.done ? 'line-through text-ink-soft' : ''}>{a.text}</span>
                          </label>
                        ) : a.text}
                      </div>
                      <p className="text-2xs text-ink-soft mt-0.5">
                        {ACT_LABEL[a.type]} · {a.by} · {a.at}
                        {a.type === 'task' && a.dueAt && !a.done && ` · ${dueTxt(a.dueAt)}`}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
