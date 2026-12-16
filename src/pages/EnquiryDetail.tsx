import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, CheckCircle2, UserCog, Mail, FileQuestion, Ban, Copy, ExternalLink, PencilRuler,
  Clock, Inbox, Flag, CircleDot, Send, FileText,
} from 'lucide-react'
import { getEnquiry, salesTeam, communications, customers, CURRENT_USER, updateRecord, createRecord, type Enquiry, type CommMessage, type Customer } from '../data'
import { Labeled } from './Customers'
import PageHeader from '../components/ui/PageHeader'
import StatusBadge from '../components/ui/StatusBadge'
import Modal from '../components/ui/Modal'
import { useToast } from '../components/ui/Toast'
import EmptyState from '../components/ui/EmptyState'
import { classNames } from '../lib/format'
import { writeErrorMessage } from '../lib/errors'
import WriteOnly from '../components/ui/WriteOnly'

// Shivam-style timeline: a small coloured dot keyed by event kind.
const dotColor: Record<string, string> = {
  received: 'bg-brand-cyan',
  routed: 'bg-brand-blue',
  assigned: 'bg-brand-green',
  contacted: 'bg-brand-blue',
  quoted: 'bg-brand-purple',
  clarify: 'bg-brand-orange',
  closed: 'bg-brand-green',
  note: 'bg-brand-orange',
}

export default function EnquiryDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const enq = id ? getEnquiry(id) : undefined
  const [reassignOpen, setReassignOpen] = useState(false)
  const [assignee, setAssignee] = useState('')
  const [editCustOpen, setEditCustOpen] = useState(false)
  const [custForm, setCustForm] = useState({ name: '', city: '', contact: '', phone: '' })
  const [, setVersion] = useState(0)

  if (!enq) {
    return (
      <div className="animate-fade">
        <PageHeader title="Enquiry not found" />
        <button className="btn-ghost" onClick={() => navigate('/sales-enquiry')}>
          <ArrowLeft size={15} /> Back to enquiries
        </button>
      </div>
    )
  }

  async function patchEnquiry(patch: Partial<Enquiry>, msg: string, tone?: 'success' | 'info') {
    if (!enq) return
    try {
      const updated = await updateRecord<Enquiry>('sales_enquiries', enq.id, patch)
      Object.assign(enq, updated)
      setVersion((v) => v + 1)
      toast(msg, tone)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not update — check connection'), 'error')
    }
  }

  async function logComm(subject: string, msg: string) {
    if (!enq) return
    try {
      const created = await createRecord<CommMessage>('communications', {
        id: `CM-${Date.now()}`,
        channel: 'Email',
        customer: enq.customer,
        subject: `${enq.id}: ${subject}`,
        by: CURRENT_USER,
        date: new Date().toISOString().slice(0, 10),
      })
      communications.unshift(created)
      toast(msg)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not log communication — check connection'), 'error')
    }
  }

  const actions = [
    { label: 'Prepare Quotation', icon: FileText, primary: true, onClick: () => navigate(`/quotation/new/${enq.id}`) },
    { label: 'Approve Enquiry', icon: CheckCircle2, onClick: () => patchEnquiry({ status: 'In Progress', assigned: true }, 'Enquiry approved') },
    { label: 'Reassign Salesperson', icon: UserCog, onClick: () => setReassignOpen(true) },
    { label: 'Generate Acknowledgement', icon: Mail, onClick: () => logComm('Enquiry acknowledgement drafted', 'Acknowledgement drafted & logged') },
    { label: 'Request Technical Clarification', icon: FileQuestion, onClick: () => logComm('Technical clarification requested', 'Clarification request logged') },
    { label: 'Mark as Irrelevant', icon: Ban, danger: true, onClick: () => patchEnquiry({ status: 'Closed' }, 'Marked as irrelevant', 'info') },
    { label: 'Mark as Duplicate', icon: Copy, onClick: () => patchEnquiry({ status: 'Closed' }, 'Marked as duplicate', 'info') },
    { label: `Open CRM lead ${enq.crmLead}`, icon: ExternalLink, onClick: () => navigate('/leads'), hidden: enq.crmLead === '—' },
    { label: 'Send to Design & Costing', icon: PencilRuler, onClick: () => patchEnquiry({ status: 'In Progress' }, 'Sent to Design & Costing') },
  ]

  return (
    <div className="animate-fade">
      <Link to="/sales-enquiry" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy-800 mb-3 hover:underline">
        <ArrowLeft size={15} /> All enquiries
      </Link>

      {/* Header card */}
      <div className="card p-[18px] mb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="font-mono text-xs text-ink-soft">{enq.id}</span>
              <StatusBadge status={enq.assigned ? 'Assigned' : enq.status} tone={enq.assigned ? 'green' : 'orange'} />
              {enq.crmLead !== '—' && <span className="chip bg-[#e9f7ef] text-[#14804a] border-[#c8ebd6]">CRM lead {enq.crmLead}</span>}
            </div>
            <h1 className="text-[18px] font-bold text-ink tracking-[-0.01em]">{enq.customer}</h1>
            <p className="text-sm text-ink-soft mt-1">{enq.summary}</p>
          </div>
          <p className="text-2xs text-ink-soft whitespace-nowrap">Received {enq.received} · engine rules</p>
        </div>

        {/* Action bar (divider above, Shivam .actions) */}
        <div className="flex flex-wrap gap-1.5 mt-3.5 pt-3.5 border-t border-hair">
          {actions.filter((a) => !a.hidden).map((a) => (
            <button
              key={a.label}
              onClick={a.onClick}
              className={classNames(
                a.primary ? 'btn-primary' : a.danger ? 'btn-ghost !text-brand-red hover:!bg-brand-red/5' : 'btn-ghost',
                'h-8 !text-[13px] px-2.5'
              )}
            >
              <a.icon size={14} /> {a.label}
            </button>
          ))}
        </div>

        {/* Awaiting-approval banner (Shivam amber) */}
        <div className="mt-3.5 flex items-start gap-2.5 rounded-md bg-[#fff8dc] border border-[#efdd9c] px-3.5 py-2.5 text-[12.5px] text-[#7a4206]">
          <Mail size={16} className="mt-px shrink-0" />
          <p>
            <span className="font-semibold">2 AI-drafted emails awaiting approval:</span> Technical clarification, Acknowledgement.
            Nothing is sent to the customer without explicit approval.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4">
        {/* Left column */}
        <div className="space-y-4">
          {/* Customer details */}
          <section className="card">
            <div className="flex items-center justify-between px-4 py-3 border-b border-hair">
              <h2 className="font-bold text-ink text-[15px]">Customer details</h2>
              <button onClick={() => {
                const match = customers.find((c) => c.name === enq.customer)
                setCustForm({
                  name: match?.name ?? enq.customer,
                  city: match?.city ?? '',
                  contact: match?.contact ?? '',
                  phone: match?.phone ?? '',
                })
                setEditCustOpen(true)
              }} className="text-xs font-semibold text-navy-800 hover:underline">Edit</button>
            </div>
            <div className="p-4">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-sm">
                {[
                  ['Contact Name', enq.contactName],
                  ['Company Name', enq.customer],
                  ['Email Address', enq.email],
                  ['Phone Number', enq.phone],
                  ['City', enq.city],
                  ['Industry / Vertical', enq.industry],
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[120px_1fr] gap-3 items-baseline">
                    <dt className="text-[12px] text-ink-soft">{k}</dt>
                    <dd className="font-semibold text-ink break-words">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* Requirement */}
          <section className="card">
            <div className="px-4 py-3 border-b border-hair"><h2 className="font-bold text-ink text-[15px]">Requirement</h2></div>
            <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[['Product', enq.product], ['Quantity', enq.qty ? `${enq.qty} Nos` : '—'], ['Est. Value', enq.value], ['Specs', enq.specs]].map(([k, v]) => (
                <div key={k} className="rounded-md border border-hair bg-canvas px-3 py-2.5">
                  <p className="text-2xs font-semibold uppercase tracking-wide text-ink-soft">{k}</p>
                  <p className="text-sm font-semibold text-ink mt-1">{v}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Timeline */}
          <section className="card">
            <div className="px-4 py-3 border-b border-hair flex items-center gap-2">
              <Clock size={16} className="text-navy-800" />
              <h2 className="font-bold text-ink text-[15px]">Enquiry timeline</h2>
            </div>
            <div className="p-4">
              <ol className="relative ml-1.5 space-y-4">
                {enq.timeline.map((t, i) => (
                  <li key={i} className="relative pl-6">
                    {/* connector line */}
                    {i < enq.timeline.length - 1 && <span className="absolute left-[3px] top-[14px] bottom-[-16px] w-px bg-hair" />}
                    <span className={classNames('absolute left-0 top-[5px] h-[9px] w-[9px] rounded-full ring-[3px] ring-white', dotColor[t.kind] ?? 'bg-brand-blue')} />
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-semibold text-ink">{t.label}</p>
                      <span className="text-2xs text-ink-soft shrink-0">{t.at}</span>
                    </div>
                    {t.note && <p className="text-xs text-ink-soft mt-0.5">{t.note}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Original email (Shivam .email-box) */}
          <section className="card">
            <div className="px-4 py-3 border-b border-hair"><h2 className="font-bold text-ink text-[15px]">Original email</h2></div>
            <div className="p-4">
              <div className="rounded-md border border-hair overflow-hidden">
                <div className="px-3.5 py-2.5 bg-canvas border-b border-hair">
                  <p className="text-[12.5px] font-semibold text-ink">{enq.comms[0].subject}</p>
                  <p className="text-2xs text-ink-soft mt-0.5">{enq.contactName} &lt;{enq.email}&gt; · {enq.received}</p>
                </div>
                <pre className="px-3.5 py-3.5 whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-ink max-h-80 overflow-y-auto">{enq.comms[0].body}</pre>
              </div>
            </div>
          </section>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Assignment */}
          <section className="card">
            <div className="px-4 py-3 border-b border-hair"><h2 className="font-bold text-ink text-[15px]">Assignment</h2></div>
            <div className="p-4">
              {enq.assigned ? (
                <>
                  <div className="flex items-center gap-2.5">
                    <div className="h-10 w-10 rounded-full bg-navy text-white flex items-center justify-center text-sm font-bold">
                      {enq.salesperson.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{enq.salesperson}</p>
                      <p className="text-2xs text-ink-soft truncate">Vertical Sales – {enq.industry} · {enq.salesEmail}</p>
                    </div>
                  </div>
                  <p className="text-xs text-ink-soft mt-3 leading-relaxed">
                    <span className="font-semibold text-ink">Reason:</span> {enq.assignReason}{' '}
                    <span className="chip bg-[#eceff4] text-[#5a6578] border-[#dde2ea] ml-1">{enq.assignMethod}</span>
                  </p>
                  <WriteOnly>
                    <button onClick={() => setReassignOpen(true)} className="btn-ghost w-full mt-3 justify-center">
                      <UserCog size={14} /> Reassign
                    </button>
                  </WriteOnly>
                </>
              ) : (
                <div className="text-center py-2">
                  <Flag size={20} className="text-brand-orange mx-auto mb-2" />
                  <p className="text-sm font-semibold text-ink">Unassigned</p>
                  <p className="text-xs text-ink-soft mt-0.5 mb-3">{enq.assignReason}</p>
                  <WriteOnly><button onClick={() => setReassignOpen(true)} className="btn-primary w-full justify-center">Assign salesperson</button></WriteOnly>
                </div>
              )}

              {enq.assigned && (
                <div className="mt-4 pt-4 border-t border-hair">
                  <p className="text-2xs font-semibold uppercase tracking-wide text-ink-soft mb-2">Assignment history</p>
                  <div className="flex items-start gap-2">
                    <CircleDot size={14} className="text-navy-800 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-ink">{enq.salesperson}</p>
                      <p className="text-2xs text-ink-soft">{enq.received} · {enq.assignMethod === 'Auto' ? 'AI' : 'S. Kumar'} · {enq.assignReason}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Communication history (Shivam .comm) */}
          <section className="card">
            <div className="px-4 py-3 border-b border-hair flex items-center justify-between">
              <h2 className="font-bold text-ink text-[15px]">Communication history</h2>
              <span className="text-2xs text-ink-soft">{enq.comms.length} message{enq.comms.length > 1 ? 's' : ''}</span>
            </div>
            <div className="p-4 space-y-2.5">
              {enq.comms.map((c, i) => (
                <div key={i} className="rounded-md border border-hair overflow-hidden">
                  <div className={classNames('flex items-center gap-2 px-3 py-2 border-b border-hair', c.dir === 'Received' ? 'bg-canvas' : 'bg-[#fff7ef]')}>
                    <span className={classNames('chip', c.dir === 'Received' ? 'bg-[#e6f4f6] text-[#0e7490] border-[#bfe3e8]' : 'bg-[#eef1f5] text-[#34465c] border-[#d9dfe7]')}>
                      {c.dir === 'Received' ? <Inbox size={11} /> : <Send size={11} />} {c.dir}
                    </span>
                    <span className="text-[12.5px] font-semibold text-ink truncate flex-1">{c.subject}</span>
                    <span className="text-2xs text-ink-soft shrink-0">{c.date.split(' ')[0]}</span>
                  </div>
                  <div className="px-3 py-2.5">
                    <p className="text-2xs text-ink-soft">{c.from} → {c.to}</p>
                    <p className="text-[13px] text-ink mt-1.5 line-clamp-3">{c.body}</p>
                  </div>
                </div>
              ))}
              {enq.comms.length === 0 && <EmptyState title="No messages yet" />}
            </div>
          </section>
        </div>
      </div>

      {/* Reassign modal */}
      <Modal
        open={reassignOpen}
        onClose={() => setReassignOpen(false)}
        title="Reassign salesperson"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setReassignOpen(false)}>Cancel</button>
            <button className="btn-primary disabled:opacity-50" disabled={!assignee} onClick={() => { setReassignOpen(false); patchEnquiry({ salesperson: assignee, assigned: true, status: enq.status === 'Manual Review' ? 'Open' : enq.status }, `Reassigned to ${assignee}`) }}>Confirm</button>
          </>
        }
      >
        <p className="text-sm text-ink-soft mb-3">Pick a salesperson to handle <span className="font-semibold text-ink">{enq.id}</span>.</p>
        <div className="space-y-2">
          {salesTeam.map((s) => (
            <button
              key={s.id}
              onClick={() => setAssignee(s.name)}
              className={classNames('w-full flex items-center gap-2.5 rounded-md border px-3 py-2.5 text-left transition-colors',
                assignee === s.name ? 'border-navy-800 bg-navy-800/5' : 'border-hair hover:bg-canvas')}
            >
              <div className="h-8 w-8 rounded-full bg-navy text-white flex items-center justify-center text-2xs font-bold">{s.name.split(' ').map((n) => n[0]).join('')}</div>
              <div>
                <p className="text-sm font-semibold text-ink">{s.name}</p>
                <p className="text-2xs text-ink-soft">{s.vertical}</p>
              </div>
              {s.vertical === enq.industry && <span className="chip bg-[#e9f7ef] text-[#14804a] border-[#c8ebd6] ml-auto">Best match</span>}
            </button>
          ))}
        </div>
      </Modal>

      <Modal open={editCustOpen} onClose={() => setEditCustOpen(false)} title="Edit Customer"
        footer={<><button className="btn-ghost" onClick={() => setEditCustOpen(false)}>Cancel</button><button className="btn-primary" onClick={async () => {
          if (!custForm.name.trim()) return toast('Customer name is required', 'info')
          try {
            const match = customers.find((c) => c.name === enq.customer)
            if (match) {
              const updated = await updateRecord<Customer>('customers', match.id, custForm)
              Object.assign(match, updated)
            } else {
              const created = await createRecord<Customer>('customers', {
                name: custForm.name.trim(),
                category: 'Contractor',
                city: custForm.city.trim() || '—',
                contact: custForm.contact.trim() || '—',
                phone: custForm.phone.trim() || '—',
                salesperson: enq.salesperson,
                projects: 1,
                value: enq.value,
                status: 'Active',
              })
              customers.unshift(created)
            }
            if (custForm.name.trim() !== enq.customer) {
              const updatedEnq = await updateRecord<Enquiry>('sales_enquiries', enq.id, { customer: custForm.name.trim() })
              Object.assign(enq, updatedEnq)
              setVersion((v) => v + 1)
            }
            setEditCustOpen(false)
            toast('Customer updated')
          } catch (err) {
            toast(writeErrorMessage(err, 'Could not save — check connection'), 'error')
          }
        }}>Save</button></>}>
        <div className="space-y-3.5">
          <Labeled label="Customer Name *"><input className="input" value={custForm.name} onChange={(e) => setCustForm({ ...custForm, name: e.target.value })} /></Labeled>
          <Labeled label="City"><input className="input" value={custForm.city} onChange={(e) => setCustForm({ ...custForm, city: e.target.value })} /></Labeled>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Contact"><input className="input" value={custForm.contact} onChange={(e) => setCustForm({ ...custForm, contact: e.target.value })} /></Labeled>
            <Labeled label="Phone"><input className="input" value={custForm.phone} onChange={(e) => setCustForm({ ...custForm, phone: e.target.value })} /></Labeled>
          </div>
        </div>
      </Modal>
    </div>
  )
}
