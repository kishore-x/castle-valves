import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Printer, Send, Trash2, Sparkles, Mail } from 'lucide-react'
import { getEnquiry } from '../data'
import {
  catalog, extractRequirement, matchItem, buildQuotation, quoteTotals, fmtPrice,
  type QuoteLine,
} from '../data/catalog'
import StatusBadge from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'
import { useToast } from '../components/ui/Toast'

export default function QuotationBuilder() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const enq = id ? getEnquiry(id) : undefined

  const req = useMemo(() => (enq ? extractRequirement(enq) : null), [enq])
  const match = useMemo(() => (req ? matchItem(req) : null), [req])
  const initialDoc = useMemo(() => (enq ? buildQuotation(enq) : null), [enq])

  const [lines, setLines] = useState<QuoteLine[]>(initialDoc?.lines ?? [])
  const [addCode, setAddCode] = useState('')
  const [gstPct] = useState(initialDoc?.gstPct ?? 18)
  const [freightPct] = useState(initialDoc?.freightPct ?? 2)
  const [sent, setSent] = useState(false)

  if (!enq || !req || !initialDoc) {
    return (
      <div className="animate-fade">
        <EmptyState title="Enquiry not found." />
        <button className="btn-ghost mt-3" onClick={() => navigate('/sales-enquiry')}>Back to enquiries</button>
      </div>
    )
  }

  const totals = quoteTotals(lines, gstPct, freightPct)

  const setQty = (i: number, qty: number) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, qty: Math.max(0, qty) } : l)))
  const setRate = (i: number, rate: number) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, rate: Math.max(0, rate) } : l)))
  const removeLine = (i: number) => setLines((ls) => ls.filter((_, j) => j !== i))
  const addItem = () => {
    const it = catalog.find((c) => c.code === addCode)
    if (!it) return
    setLines((ls) => [...ls, { code: it.code, description: it.name, hsn: it.hsn, qty: 1, uom: it.uom, rate: it.unitPrice }])
    setAddCode('')
  }

  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="animate-fade">
      {/* Breadcrumb / title */}
      <div className="flex items-center gap-2 mb-1">
        <Link to={`/sales-enquiry/${enq.id}`} className="text-ink-soft hover:text-ink inline-flex items-center gap-1 text-sm">
          <ArrowLeft size={15} /> {enq.id}
        </Link>
      </div>
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-[30px] font-extrabold tracking-tight text-ink leading-none">Prepare quotation</h1>
          <p className="text-ink-soft mt-1.5">Auto-matched from the enquiry against the product item master. Review and send for approval.</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button className="btn-ghost" onClick={() => window.print()}><Printer size={15} /> Print / PDF</button>
          <button
            className="btn-primary disabled:opacity-50"
            disabled={!lines.length || sent}
            onClick={() => { setSent(true); toast('Quotation sent to approvals') }}
          >
            <Send size={15} /> {sent ? 'Sent for approval' : 'Send for approval'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-4 print:block">
        {/* LEFT — builder */}
        <div className="space-y-4 print:hidden">
          {/* Extracted requirement */}
          <section className="card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={16} className="text-brand-purple" />
              <h2 className="font-bold text-ink text-[15px]">Requirement extracted from email</h2>
              <StatusBadge status={`${match!.score}% match`} tone={match!.score >= 80 ? 'green' : match!.score >= 55 ? 'orange' : 'red'} />
            </div>
            <div className="rounded-md bg-[#f1f4f9] border border-hair p-3 text-sm text-ink-soft mb-3">“{req.raw}”</div>
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-y-2.5 gap-x-4">
              {[
                ['Valve type', req.valveType],
                ['Size', req.dn ? `DN${req.dn}` : '—'],
                ['Rating', req.pn ?? '—'],
                ['Body', req.body ?? '—'],
                ['Operation', req.operation ?? '—'],
                ['Quantity', `${req.qty} Nos`],
                ['Customer', enq.customer],
                ['Owner', enq.salesperson],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-2xs uppercase tracking-wide text-ink-soft">{k}</dt>
                  <dd className="font-semibold text-ink text-sm">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="text-2xs text-ink-soft mt-3">{match!.reason}{match!.item ? ` → ${match!.item.code}` : ''}.</p>
          </section>

          {/* Editable line items */}
          <section className="card overflow-hidden">
            <div className="px-4 py-3 border-b border-hair flex items-center justify-between">
              <h2 className="font-bold text-ink text-[15px]">Quotation line items</h2>
              <span className="text-2xs text-ink-soft">Matched from item master · editable</span>
            </div>
            {lines.length ? (
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="th">Code</th><th className="th">Description</th>
                    <th className="th text-right">Qty</th><th className="th text-right">Rate (₹)</th>
                    <th className="th text-right">Amount</th><th className="th"></th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((l, i) => (
                    <tr key={i} className="border-t border-hair">
                      <td className="td font-mono text-2xs text-ink-soft align-top">{l.code}</td>
                      <td className="td align-top">
                        <p className="text-sm text-ink">{l.description}</p>
                        <p className="text-2xs text-ink-soft">HSN {l.hsn} · per {l.uom}{l.matchScore ? ` · ${l.matchScore}% match` : ''}</p>
                      </td>
                      <td className="td text-right align-top">
                        <input type="number" value={l.qty} onChange={(e) => setQty(i, +e.target.value)} className="input !h-8 w-16 text-right text-sm" />
                      </td>
                      <td className="td text-right align-top">
                        <input type="number" value={l.rate} onChange={(e) => setRate(i, +e.target.value)} className="input !h-8 w-24 text-right text-sm" />
                      </td>
                      <td className="td text-right align-top font-semibold text-ink tabular-nums">{fmtPrice(l.qty * l.rate)}</td>
                      <td className="td text-right align-top">
                        <button onClick={() => removeLine(i)} className="text-ink-soft hover:text-brand-red"><Trash2 size={15} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <EmptyState title="No line items. Add from the item master below." />
            )}
            {/* Add from item master */}
            <div className="px-4 py-3 border-t border-hair flex items-center gap-2">
              <select value={addCode} onChange={(e) => setAddCode(e.target.value)} className="input !h-9 flex-1 text-sm">
                <option value="">Add item from master…</option>
                {catalog.map((c) => (
                  <option key={c.code} value={c.code}>{c.code} — {c.name} ({fmtPrice(c.unitPrice)})</option>
                ))}
              </select>
              <button className="btn-ghost" disabled={!addCode} onClick={addItem}><Plus size={15} /> Add</button>
            </div>
          </section>
        </div>

        {/* RIGHT — totals summary (screen only) */}
        <aside className="print:hidden">
          <div className="card p-4 sticky top-4">
            <h3 className="font-bold text-ink text-[15px] mb-3">Summary</h3>
            <dl className="space-y-2 text-sm">
              <Row k="Subtotal (Ex-works)" v={fmtPrice(totals.subtotal)} />
              <Row k={`Freight (${freightPct}%)`} v={fmtPrice(totals.freight)} />
              <Row k="Taxable value" v={fmtPrice(totals.taxable)} />
              <Row k={`GST (${gstPct}%)`} v={fmtPrice(totals.gst)} />
              <div className="h-px bg-hair my-1" />
              <div className="flex items-center justify-between">
                <dt className="font-bold text-ink">Grand total</dt>
                <dd className="font-extrabold text-ink text-lg tabular-nums">{fmtPrice(totals.grand)}</dd>
              </div>
            </dl>
            <button className="btn-ghost w-full justify-center mt-4" onClick={() => toast('Draft quotation saved')}>Save draft</button>
            <div className="mt-3 rounded-md bg-[#f1f4f9] border border-hair p-2.5 text-2xs text-ink-soft flex gap-2">
              <Mail size={14} className="shrink-0 mt-0.5" />
              On approval, this quotation is emailed to {enq.contactName} at {enq.email} in Castle Valves branding.
            </div>
          </div>
        </aside>
      </div>

      {/* BRANDED QUOTATION DOCUMENT (print) */}
      <div className="mt-6 print:mt-0">
        <h2 className="text-2xs uppercase tracking-wide text-ink-soft mb-2 print:hidden">Quotation preview — Castle Valves branding</h2>
        <div id="quote-doc" className="mx-auto max-w-[820px] bg-white border border-hair rounded-md shadow-card print:shadow-none print:border-0">
          {/* Letterhead */}
          <div className="flex items-start justify-between gap-6 px-8 pt-8 pb-5 border-b-2 border-navy-sidebar">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-navy-sidebar px-3 py-2">
                <img src="/castle-logo.png" alt="Castle Valves" className="h-8 w-auto object-contain" />
              </div>
              <div>
                <p className="font-extrabold text-ink text-lg leading-tight">Castle Valves Pvt. Ltd.</p>
                <p className="text-2xs text-ink-soft">Industrial Valves · Flow Control Solutions</p>
                <p className="text-2xs text-ink-soft">Plot 14, MIDC Industrial Area, Pune 411026 · GSTIN 27ABCDE1234F1Z5</p>
                <p className="text-2xs text-ink-soft">sales@castlevalves.in · +91 20 4000 1200</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-extrabold tracking-wide text-navy-sidebar">QUOTATION</p>
              <p className="text-2xs text-ink-soft mt-1">No. <span className="font-mono text-ink">{initialDoc.number}</span></p>
              <p className="text-2xs text-ink-soft">Date: {today}</p>
              <p className="text-2xs text-ink-soft">Valid: 30 days</p>
              <p className="text-2xs text-ink-soft">Ref enquiry: {enq.id}</p>
            </div>
          </div>

          {/* Bill to */}
          <div className="px-8 py-5 grid grid-cols-2 gap-6 border-b border-hair">
            <div>
              <p className="text-2xs uppercase tracking-wide text-ink-soft mb-1">Quotation to</p>
              <p className="font-bold text-ink">{enq.customer}</p>
              <p className="text-sm text-ink-soft">Kind attn: {enq.contactName}</p>
              <p className="text-sm text-ink-soft">{enq.city}</p>
              <p className="text-sm text-ink-soft">{enq.email}</p>
            </div>
            <div className="text-right">
              <p className="text-2xs uppercase tracking-wide text-ink-soft mb-1">Sales contact</p>
              <p className="font-bold text-ink">{enq.salesperson}</p>
              <p className="text-sm text-ink-soft">{enq.salesEmail}</p>
              <p className="text-sm text-ink-soft">{enq.industry}</p>
            </div>
          </div>

          {/* Line table */}
          <div className="px-8 py-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#f1f4f9] text-ink">
                  <th className="text-left font-semibold px-2 py-2 w-8">#</th>
                  <th className="text-left font-semibold px-2 py-2">Description</th>
                  <th className="text-left font-semibold px-2 py-2">HSN</th>
                  <th className="text-right font-semibold px-2 py-2">Qty</th>
                  <th className="text-right font-semibold px-2 py-2">Rate</th>
                  <th className="text-right font-semibold px-2 py-2">Amount</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((l, i) => (
                  <tr key={i} className="border-b border-hair align-top">
                    <td className="px-2 py-2 text-ink-soft">{i + 1}</td>
                    <td className="px-2 py-2">
                      <p className="text-ink">{l.description}</p>
                      <p className="text-2xs text-ink-soft font-mono">{l.code}</p>
                    </td>
                    <td className="px-2 py-2 text-ink-soft">{l.hsn}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{l.qty} {l.uom}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{fmtPrice(l.rate)}</td>
                    <td className="px-2 py-2 text-right tabular-nums font-semibold text-ink">{fmtPrice(l.qty * l.rate)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <FootRow k="Subtotal (Ex-works)" v={fmtPrice(totals.subtotal)} />
                <FootRow k={`Freight (${freightPct}%)`} v={fmtPrice(totals.freight)} />
                <FootRow k={`GST (${gstPct}%)`} v={fmtPrice(totals.gst)} />
                <tr className="border-t-2 border-navy-sidebar">
                  <td colSpan={4}></td>
                  <td className="px-2 py-2 text-right font-extrabold text-ink">Grand total</td>
                  <td className="px-2 py-2 text-right font-extrabold text-ink tabular-nums">{fmtPrice(totals.grand)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Terms */}
          <div className="px-8 pb-6">
            <p className="text-2xs uppercase tracking-wide text-ink-soft mb-2">Terms &amp; conditions</p>
            <ol className="list-decimal pl-5 space-y-1 text-2xs text-ink-soft">
              {initialDoc.notes.map((n, i) => <li key={i}>{n}</li>)}
            </ol>
            <div className="mt-8 flex items-end justify-between">
              <p className="text-2xs text-ink-soft">This is a system-generated quotation and is valid without signature.</p>
              <div className="text-right">
                <p className="font-bold text-ink">For Castle Valves Pvt. Ltd.</p>
                <p className="text-2xs text-ink-soft mt-6">Authorised Signatory</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-ink-soft">{k}</dt>
      <dd className="text-ink tabular-nums">{v}</dd>
    </div>
  )
}
function FootRow({ k, v }: { k: string; v: string }) {
  return (
    <tr>
      <td colSpan={4}></td>
      <td className="px-2 py-1.5 text-right text-ink-soft">{k}</td>
      <td className="px-2 py-1.5 text-right tabular-nums text-ink">{v}</td>
    </tr>
  )
}
