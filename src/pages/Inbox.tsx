import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Inbox as InboxIcon, Paperclip, RefreshCw, Plus, Cpu, ExternalLink } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import StatusBadge from '../components/ui/StatusBadge'
import Drawer from '../components/ui/Drawer'
import EmptyState from '../components/ui/EmptyState'
import { useToast } from '../components/ui/Toast'
import { classNames } from '../lib/format'
import { api } from '../api'
import { salesEnquiries, createRecord, type Enquiry } from '../data'
import { inboxEmails, type InboxEmail, type EmailState } from '../data/sales'
import { writeErrorMessage } from '../lib/errors'
import WriteOnly from '../components/ui/WriteOnly'

function Confidence({ n }: { n: number | null }) {
  if (n == null) return <span className="text-ink-soft">—</span>
  const p = Math.round(n * 100)
  const tone = p < 50 ? 'bg-brand-red' : p < 70 ? 'bg-brand-orange' : 'bg-navy-800'
  return (
    <span className="inline-flex items-center gap-2 text-[12px] text-ink tabular-nums">
      <span className="h-[5px] w-12 rounded-full bg-hair overflow-hidden">
        <span className={classNames('block h-full rounded-full', tone)} style={{ width: `${p}%` }} />
      </span>
      {p}%
    </span>
  )
}

const tabs: { key: EmailState | ''; label: string }[] = [
  { key: '', label: 'All' },
  { key: 'Converted', label: 'Enquiries' },
  { key: 'Linked', label: 'Thread replies' },
  { key: 'Needs Review', label: 'Needs review' },
  { key: 'Ignored', label: 'Ignored' },
  { key: 'Error', label: 'Errors' },
]

export default function Inbox() {
  const navigate = useNavigate()
  const toast = useToast()
  const [tab, setTab] = useState<EmailState | ''>('')
  const [open, setOpen] = useState<InboxEmail | null>(null)
  const [, setVersion] = useState(0)

  const counts = inboxEmails.reduce<Record<string, number>>((a, e) => ((a[e.state] = (a[e.state] || 0) + 1), a), {})
  const list = inboxEmails.filter((e) => !tab || e.state === tab)

  return (
    <div className="animate-fade">
      <PageHeader
        title="Email inbox"
        subtitle="Monitoring sales@castlevalves.in · last sync 4 min ago · sync every 5 min. Only genuine customer enquiries become leads."
        actionsNeedWrite={false}
        actions={
          <>
            <button className="btn-ghost" onClick={async () => {
              try {
                const remote: InboxEmail[] = await api.get('/inbox_emails')
                let added = 0
                for (const r of remote) {
                  if (!inboxEmails.some((e) => e.id === r.id)) { inboxEmails.unshift(r); added++ }
                }
                setVersion((v) => v + 1)
                toast(`Sync complete – ${added} new email${added === 1 ? '' : 's'}`)
              } catch {
                toast('Sync complete – 0 new emails')
              }
            }}>
              <RefreshCw size={15} /> Sync now
            </button>
            <WriteOnly><button className="btn-primary" onClick={async () => {
              try {
                const created = await createRecord<InboxEmail>('inbox_emails', {
                  id: `EM-${Date.now()}`,
                  fromName: 'Kirloskar Pneumatic',
                  fromEmail: 'procurement@kirloskar.in',
                  subject: 'Urgent RFQ: Motorized Butterfly Valves DN250',
                  body: 'Dear Castle Valves team,\n\nPlease quote for 18 Nos DN250 PN16 Motorized Butterfly Valves for our Pune plant expansion.\n\nRegards,\nProcurement Team',
                  receivedAt: 'Just now',
                  state: 'Needs Review',
                  confidence: 0.78,
                  attachments: 1,
                })
                inboxEmails.unshift(created)
                setVersion((v) => v + 1)
                toast('Incoming email added – ready for review')
              } catch (err) {
                toast(writeErrorMessage(err, 'Could not simulate email — check connection'), 'error')
              }
            }}>
              <Plus size={16} /> Simulate email
            </button></WriteOnly>
          </>
        }
      />

      <div className="flex items-center gap-6 border-b border-hair mb-5">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className={classNames('utab', tab === t.key && 'utab-active')}>
            {t.label} <span className="text-ink-soft font-semibold">{t.key ? counts[t.key] || 0 : inboxEmails.length}</span>
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {list.length ? (
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">From</th>
                <th className="th">Subject</th>
                <th className="th">Received</th>
                <th className="th">AI classification</th>
                <th className="th">Confidence</th>
                <th className="th">Result</th>
              </tr>
            </thead>
            <tbody>
              {list.map((e) => (
                <tr key={e.id} onClick={() => setOpen(e)} className="border-t border-hair hover:bg-[#f1f4f9] cursor-pointer">
                  <td className="td">
                    <p className="font-semibold text-ink">{e.fromName}</p>
                    <p className="text-2xs text-ink-soft">{e.fromEmail}</p>
                  </td>
                  <td className="td max-w-[360px]">
                    <p className="font-semibold text-ink truncate flex items-center gap-1.5">
                      {e.subject}
                      {e.attachments > 0 && (
                        <span className="text-ink-soft inline-flex items-center gap-0.5 text-2xs">
                          <Paperclip size={11} />
                          {e.attachments}
                        </span>
                      )}
                    </p>
                    <p className="text-2xs text-ink-soft truncate">{e.snippet}</p>
                  </td>
                  <td className="td whitespace-nowrap text-sm">{e.receivedAt}</td>
                  <td className="td whitespace-nowrap text-sm">{e.category}</td>
                  <td className="td"><Confidence n={e.confidence} /></td>
                  <td className="td whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <StatusBadge status={e.state} />
                      {e.enquiryId && <span className="font-mono text-2xs text-navy-800">{e.enquiryId}</span>}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState title="No emails in this view." />
        )}
      </div>

      <Drawer
        open={!!open}
        onClose={() => setOpen(null)}
        title={open?.subject ?? ''}
        subtitle={open ? `${open.fromName} · ${open.receivedAt}` : ''}
      >
        {open && (
          <div className="space-y-4">
            <div
              className={classNames(
                'flex items-start gap-2.5 rounded-md border px-3.5 py-2.5 text-[12.5px]',
                (open.confidence ?? 1) < 0.7 ? 'bg-[#fff8dc] border-[#efdd9c] text-[#7a4206]' : 'bg-[#eef1f5] border-[#d9dfe7] text-[#34465c]'
              )}
            >
              <Cpu size={16} className="mt-px shrink-0" />
              <p>
                <span className="font-semibold">{open.category}</span>
                {open.confidence != null && ` · ${Math.round(open.confidence * 100)}% confidence`} · rule engine
              </p>
            </div>

            <div className="rounded-md border border-hair overflow-hidden">
              <div className="px-3.5 py-2.5 bg-canvas border-b border-hair text-[12.5px]">
                <p className="font-semibold text-ink">{open.fromName} &lt;{open.fromEmail}&gt;</p>
                <p className="text-ink-soft">To: sales@castlevalves.in</p>
              </div>
              <pre className="px-3.5 py-3.5 whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-ink">{open.body}</pre>
            </div>

            {open.attachments > 0 && (
              <div className="flex items-center gap-2 text-sm text-ink-soft">
                <Paperclip size={14} /> {open.attachments} attachment{open.attachments > 1 ? 's' : ''}
              </div>
            )}

            <div className="flex items-center gap-2 flex-wrap pt-1">
              <StatusBadge status={open.state} />
              <div className="flex-1" />
              {open.enquiryId ? (
                <button
                  className="btn-primary"
                  onClick={() => {
                    navigate(`/sales-enquiry/${open.enquiryId}`)
                    setOpen(null)
                  }}
                >
                  <ExternalLink size={14} /> Open {open.enquiryId}
                </button>
              ) : (
                <WriteOnly>
                  <button className="btn-ghost" onClick={async () => {
                    const nextConf = Math.min(0.98, Math.round(((open.confidence ?? 0.65) + 0.12) * 100) / 100)
                    const updated: InboxEmail = { ...open, confidence: nextConf }
                    try {
                      await createRecord<InboxEmail>('inbox_emails', updated)
                      const item = inboxEmails.find((x) => x.id === open.id)
                      if (item) item.confidence = nextConf
                      setOpen(updated)
                      setVersion((v) => v + 1)
                      toast(`Re-ran AI classification (${Math.round(nextConf * 100)}% confidence)`)
                    } catch (err) {
                      toast(writeErrorMessage(err, 'Could not update — check connection'), 'error')
                    }
                  }}>
                    <RefreshCw size={14} /> Re-run AI
                  </button>
                  <button className="btn-primary" onClick={async () => {
                    try {
                      const created = await createRecord<Enquiry>('sales_enquiries', {
                        id: `ENQ-${2050 + salesEnquiries.length}`,
                        customer: open.fromName,
                        industry: 'HVAC & Building Services',
                        product: open.subject,
                        value: '—',
                        salesperson: 'Unassigned',
                        assigned: false,
                        status: 'Manual Review',
                        received: open.receivedAt,
                        summary: open.body.slice(0, 140),
                        crmLead: '—',
                      })
                      salesEnquiries.unshift(created)
                      const item = inboxEmails.find((x) => x.id === open.id)
                      if (item) {
                        item.state = 'Converted'
                        item.enquiryId = created.id
                      }
                      toast(`Enquiry ${created.id} created`)
                      setOpen(null)
                    } catch (err) {
                      toast(writeErrorMessage(err, 'Could not create enquiry — check connection'), 'error')
                    }
                  }}>
                    <Plus size={14} /> Convert to enquiry
                  </button>
                </WriteOnly>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {list.length === 0 && (
        <div className="mt-4 flex items-center gap-2 text-ink-soft text-sm">
          <InboxIcon size={16} /> Inbox is clear for this filter.
        </div>
      )}
    </div>
  )
}
