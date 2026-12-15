import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Send, X, Check, Info } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import StatusBadge from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'
import { useToast } from '../components/ui/Toast'
import { classNames } from '../lib/format'
import { communications, CURRENT_USER, createRecord, type CommMessage } from '../data'
import { drafts as seedDrafts, type Draft, type DraftStatus } from '../data/sales'
import { writeErrorMessage } from '../lib/errors'
import WriteOnly from '../components/ui/WriteOnly'

const tabs: DraftStatus[] = ['Pending Approval', 'Sent', 'Rejected', 'Cancelled']

export default function Approvals() {
  const toast = useToast()
  const [tab, setTab] = useState<DraftStatus>('Pending Approval')
  const [drafts, setDrafts] = useState<Draft[]>(seedDrafts)
  const [selId, setSelId] = useState<string>(seedDrafts.find((d) => d.status === 'Pending Approval')?.id ?? '')
  const [mode, setMode] = useState<'edit' | 'preview'>('edit')

  const counts = useMemo(() => drafts.reduce<Record<string, number>>((a, d) => ((a[d.status] = (a[d.status] || 0) + 1), a), {}), [drafts])
  const list = drafts.filter((d) => d.status === tab)
  const sel = drafts.find((d) => d.id === selId && d.status === tab) ?? list[0]

  const [to, setTo] = useState(sel?.to ?? '')
  const [subject, setSubject] = useState(sel?.subject ?? '')
  const [body, setBody] = useState(sel?.body ?? '')

  // Sync editor fields when the selected draft changes.
  const [lastSel, setLastSel] = useState(sel?.id)
  if (sel && sel.id !== lastSel) {
    setLastSel(sel.id)
    setTo(sel.to)
    setSubject(sel.subject)
    setBody(sel.body)
    setMode('edit')
  }

  const pick = (id: string) => setSelId(id)
  const setStatus = async (status: DraftStatus, msg: string) => {
    if (!sel) return
    if (status === 'Sent') {
      try {
        const created = await createRecord<CommMessage>('communications', {
          id: `CM-${Date.now()}`,
          channel: 'Email',
          customer: sel.to,
          subject,
          by: CURRENT_USER,
          date: new Date().toISOString().slice(0, 10),
        })
        communications.unshift(created)
      } catch (err) {
        toast(writeErrorMessage(err, 'Could not send — check connection'), 'error')
        return
      }
    }
    setDrafts((ds) => ds.map((d) => (d.id === sel.id ? { ...d, status, to, subject, body, approvedBy: status === 'Sent' ? CURRENT_USER : d.approvedBy } : d)))
    toast(msg)
  }

  const editable = sel?.status === 'Pending Approval'

  return (
    <div className="animate-fade">
      <PageHeader
        title="Email approvals"
        subtitle="AI drafts customer emails; a salesperson or administrator must review and explicitly approve every send. Nothing goes out automatically."
      />

      <div className="flex items-center gap-6 border-b border-hair mb-5">
        {tabs.map((t) => (
          <button key={t} onClick={() => { setTab(t); setSelId('') }} className={classNames('utab', tab === t && 'utab-active')}>
            {t} <span className="text-ink-soft font-semibold">{counts[t] || 0}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-4 items-start">
        {/* List */}
        <div className="card overflow-hidden">
          {list.length ? (
            list.map((d) => (
              <button
                key={d.id}
                onClick={() => pick(d.id)}
                className={classNames(
                  'w-full text-left px-4 py-3 border-b border-hair last:border-b-0 transition-colors',
                  sel?.id === d.id ? 'bg-[#eef1f5] shadow-[inset_3px_0_0_#1d3a63]' : 'hover:bg-canvas'
                )}
              >
                <div className="flex items-center gap-2">
                  <StatusBadge status={d.type === 'clarification' ? 'Clarification' : 'Acknowledgement'} tone={d.type === 'clarification' ? 'purple' : 'blue'} />
                  <span className="font-mono text-2xs text-ink-soft">{d.enquiryId}</span>
                  <span className="flex-1" />
                  <span className="text-2xs text-ink-soft">{d.createdAt.split(' ')[0]}</span>
                </div>
                <p className="font-semibold text-ink mt-1.5">{d.company}</p>
                <p className="text-2xs text-ink-soft truncate">{d.subject}</p>
                <p className="text-2xs text-ink-soft mt-0.5">Owner: {d.owner}</p>
              </button>
            ))
          ) : (
            <EmptyState title={tab === 'Pending Approval' ? 'No drafts waiting for approval.' : 'Nothing here.'} />
          )}
        </div>

        {/* Editor */}
        {sel ? (
          <div className="card">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-hair">
              <StatusBadge status={sel.type === 'clarification' ? 'Technical clarification' : 'Acknowledgement'} tone={sel.type === 'clarification' ? 'purple' : 'blue'} />
              <StatusBadge status={sel.status} />
              <span className="flex-1" />
              <Link to={`/sales-enquiry/${sel.enquiryId}`} className="text-xs font-semibold text-navy-800 hover:underline">
                Open {sel.enquiryId} →
              </Link>
            </div>
            <div className="p-4 space-y-4">
              {sel.status === 'Sent' && (
                <div className="flex items-start gap-2.5 rounded-md bg-[#e9f7ef] border border-[#c8ebd6] px-3.5 py-2.5 text-[12.5px] text-[#14532d]">
                  <Check size={16} className="mt-px shrink-0" />
                  <p>Sent {sel.sentAt} · approved by {sel.approvedBy} · demo mode (not delivered)</p>
                </div>
              )}

              <div className="flex items-center gap-6 border-b border-hair">
                <button onClick={() => setMode('edit')} className={classNames('utab', mode === 'edit' && 'utab-active')}>Edit</button>
                <button onClick={() => setMode('preview')} className={classNames('utab', mode === 'preview' && 'utab-active')}>Preview</button>
              </div>

              {mode === 'edit' ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[12px] font-semibold text-ink-soft mb-1">To</label>
                    <input className="input" value={to} disabled={!editable} onChange={(e) => setTo(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-ink-soft mb-1">Subject</label>
                    <input className="input" value={subject} disabled={!editable} onChange={(e) => setSubject(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-ink-soft mb-1">Message</label>
                    <textarea
                      className="input !h-auto py-2.5 leading-relaxed"
                      rows={14}
                      value={body}
                      disabled={!editable}
                      onChange={(e) => setBody(e.target.value)}
                    />
                  </div>
                  <p className="text-2xs text-ink-soft">Drafted by AI · {sel.createdAt}</p>
                </div>
              ) : (
                <div className="rounded-md border border-hair overflow-hidden">
                  <div className="px-4 py-3 bg-white border-b border-hair text-[12.5px] space-y-0.5">
                    <p><span className="text-ink-soft">From:</span> sales@castlevalves.in</p>
                    <p><span className="text-ink-soft">To:</span> {to}</p>
                    <p><span className="text-ink-soft">Subject:</span> <strong className="text-ink">{subject}</strong></p>
                  </div>
                  <pre className="px-4 py-4 whitespace-pre-wrap font-sans text-[13.5px] leading-relaxed text-ink">{body}</pre>
                </div>
              )}

              {editable ? (
                <WriteOnly><div className="flex items-center gap-2 pt-1">
                  <button className="btn-ghost !text-brand-red hover:!bg-brand-red/5" onClick={() => setStatus('Rejected', 'Draft rejected')}>
                    <X size={15} /> Reject
                  </button>
                  <span className="flex-1" />
                  <button className="btn-ghost" onClick={() => { if (sel) setDrafts((ds) => ds.map((d) => (d.id === sel.id ? { ...d, to, subject, body } : d))); toast('Draft saved') }}>Save changes</button>
                  <button className="btn-primary" onClick={() => setStatus('Sent', 'Email approved and sent')}>
                    <Send size={15} /> Approve &amp; send
                  </button>
                </div></WriteOnly>
              ) : (
                <div className="flex items-start gap-2 text-2xs text-ink-soft">
                  <Info size={13} className="mt-0.5 shrink-0" /> This draft is {sel.status.toLowerCase()} and can no longer be edited.
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="card">
            <EmptyState title="Select a draft to review." />
          </div>
        )}
      </div>
    </div>
  )
}
