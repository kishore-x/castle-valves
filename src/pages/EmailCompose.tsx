import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Mail, Send, Sparkles, RotateCcw } from 'lucide-react'
import {
  getEnquiry, createRecord, communications, CURRENT_USER, type CommMessage,
} from '../data'
import StatusBadge from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'
import { useToast } from '../components/ui/Toast'
import { writeErrorMessage } from '../lib/errors'

type Kind = 'clarification' | 'acknowledgement'

const META: Record<Kind, { title: string; subtitle: string; badge: string }> = {
  clarification: {
    title: 'Request technical clarification',
    subtitle: 'AI has drafted a clarification email from the enquiry. Review, add your questions, then send for approval.',
    badge: 'Clarification',
  },
  acknowledgement: {
    title: 'Enquiry acknowledgement',
    subtitle: 'AI has drafted an acknowledgement from the enquiry. Review and send for approval.',
    badge: 'Acknowledgement',
  },
}

function draftFor(kind: Kind, e: ReturnType<typeof getEnquiry>) {
  if (!e) return { subject: '', body: '' }
  const line = `${e.qty} Nos ${e.product}${e.specs ? ` (${e.specs})` : ''}`
  if (kind === 'clarification') {
    return {
      subject: `${e.id} – Technical clarification required for ${e.product}`,
      body:
`Dear ${e.contactName},

Thank you for your enquiry for ${line}.

To prepare an accurate techno-commercial offer, we request clarification on the following points:

1. Preferred end connection / flange standard (e.g. ASME B16.5, EN 1092-1)?
2. Operating medium, temperature and working pressure range?
3. Required testing & certification (hydro test, IBR, third-party inspection)?
4. Expected delivery location and target schedule?

Kindly confirm the above at your convenience so we can share our best offer.

Best regards,
${e.salesperson}
Castle Valves Pvt. Ltd.
${e.salesEmail}`,
    }
  }
  return {
    subject: `${e.id} – Enquiry received, offer in progress`,
    body:
`Dear ${e.contactName},

Thank you for your enquiry for ${line}.

We confirm receipt of your requirement. Our engineering team is preparing a technical offer with delivery schedule and we will revert within 2 working days.

Best regards,
${e.salesperson}
Castle Valves Pvt. Ltd.
${e.salesEmail}`,
  }
}

export default function EmailCompose() {
  const { id, kind } = useParams<{ id: string; kind: Kind }>()
  const navigate = useNavigate()
  const toast = useToast()
  const enq = id ? getEnquiry(id) : undefined
  const k: Kind = kind === 'acknowledgement' ? 'acknowledgement' : 'clarification'
  const meta = META[k]

  const initial = useMemo(() => draftFor(k, enq), [k, enq])
  const [to, setTo] = useState(enq?.email ?? '')
  const [cc, setCc] = useState('')
  const [subject, setSubject] = useState(initial.subject)
  const [body, setBody] = useState(initial.body)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  if (!enq) {
    return (
      <div className="animate-fade">
        <EmptyState title="Enquiry not found." />
        <button className="btn-ghost mt-3" onClick={() => navigate('/sales-enquiry')}>Back to enquiries</button>
      </div>
    )
  }

  const resetDraft = () => { setSubject(initial.subject); setBody(initial.body); toast('Reset to AI draft', 'info') }

  const sendForApproval = async () => {
    setSending(true)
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
      setSent(true)
      toast('Email sent for approval — it will be mailed to the customer once approved')
      setTimeout(() => navigate(`/sales-enquiry/${enq.id}`), 700)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not submit — check connection'), 'error')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="animate-fade">
      <Link to={`/sales-enquiry/${enq.id}`} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy-800 mb-3 hover:underline">
        <ArrowLeft size={15} /> {enq.id} · {enq.customer}
      </Link>

      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-[30px] font-extrabold tracking-tight text-ink leading-none">{meta.title}</h1>
            <StatusBadge status={meta.badge} tone="orange" />
          </div>
          <p className="text-ink-soft mt-1.5">{meta.subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4">
        {/* Composer */}
        <section className="card p-4">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={16} className="text-brand-purple" />
            <h2 className="font-bold text-ink text-[15px]">Drafted email</h2>
            <span className="flex-1" />
            <button className="btn-ghost !h-8 !text-[13px]" onClick={resetDraft}><RotateCcw size={14} /> Reset to AI draft</button>
          </div>

          <div className="space-y-3">
            <Field label="To">
              <input value={to} onChange={(e) => setTo(e.target.value)} className="input w-full" placeholder="customer@example.com" />
            </Field>
            <Field label="Cc (optional)">
              <input value={cc} onChange={(e) => setCc(e.target.value)} className="input w-full" placeholder="colleague@castlevalves.in" />
            </Field>
            <Field label="Subject">
              <input value={subject} onChange={(e) => setSubject(e.target.value)} className="input w-full" />
            </Field>
            <Field label="Message">
              <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={16} className="input w-full !h-auto py-2.5 leading-relaxed font-[inherit]" />
            </Field>
          </div>

          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-hair">
            <button
              className="btn-primary disabled:opacity-50"
              disabled={!to || !subject || !body || sending || sent}
              onClick={sendForApproval}
            >
              <Send size={15} /> {sent ? 'Sent for approval' : sending ? 'Sending…' : 'Send for approval'}
            </button>
            <button className="btn-ghost" onClick={() => navigate(`/sales-enquiry/${enq.id}`)}>Cancel</button>
          </div>
        </section>

        {/* Side context */}
        <aside>
          <div className="card p-4 sticky top-4">
            <h3 className="font-bold text-ink text-[15px] mb-3">Enquiry context</h3>
            <dl className="space-y-2.5 text-sm">
              <Ctx k="Customer" v={enq.customer} />
              <Ctx k="Contact" v={enq.contactName} />
              <Ctx k="Requirement" v={`${enq.qty} Nos ${enq.product}`} />
              <Ctx k="Specs" v={enq.specs} />
              <Ctx k="Owner" v={enq.salesperson} />
            </dl>
            <div className="mt-4 rounded-md bg-[#fff8dc] border border-[#efdd9c] p-2.5 text-2xs text-[#946200] flex gap-2">
              <Mail size={14} className="shrink-0 mt-0.5" />
              Nothing is sent to the customer automatically. This email goes to Approvals and is mailed only after explicit approval.
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-2xs uppercase tracking-wide text-ink-soft mb-1">{label}</label>
      {children}
    </div>
  )
}
function Ctx({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-2xs uppercase tracking-wide text-ink-soft">{k}</dt>
      <dd className="text-ink">{v}</dd>
    </div>
  )
}
