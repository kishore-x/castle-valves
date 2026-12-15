import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Download } from 'lucide-react'
import { quotations, sampleQuotationItems, createRecord, updateRecord } from '../data'
import type { Quotation } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import Drawer from '../components/ui/Drawer'
import Modal from '../components/ui/Modal'
import { Labeled } from './Customers'
import { useToast } from '../components/ui/Toast'
import { formatINR } from '../lib/format'
import { writeErrorMessage } from '../lib/errors'
import WriteOnly from '../components/ui/WriteOnly'

export default function Quotations() {
  const [params] = useSearchParams()
  const [status, setStatus] = useState(params.get('status') ?? '')
  const [selected, setSelected] = useState<Quotation | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [version, setVersion] = useState(0)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ customer: '', project: '', amount: '', status: 'Draft' as Quotation['status'] })
  const toast = useToast()
  const rows = useMemo(() => (status ? quotations.filter((q) => q.status === status || (status === 'Pending' && q.status === 'Pending')) : quotations), [status, version])

  async function handleCreate() {
    if (!form.customer.trim() || !form.project.trim()) return toast('Customer and project are required', 'info')
    const num = Number(form.amount) || 0
    const gstVal = Math.round(num * 0.18 * 100) / 100
    const totVal = Math.round((num + gstVal) * 100) / 100
    setSaving(true)
    try {
      const created = await createRecord<Quotation>('quotations', {
        id: `QT-${2050 + quotations.length}`,
        customer: form.customer.trim(),
        project: form.project.trim(),
        amount: num ? `₹${num} L` : '—',
        gst: num ? `₹${gstVal} L` : '—',
        total: num ? `₹${totVal} L` : '—',
        status: form.status,
        date: new Date().toISOString().slice(0, 10),
      })
      quotations.unshift(created)
      setVersion((v) => v + 1)
      setForm({ customer: '', project: '', amount: '', status: 'Draft' })
      setAddOpen(false)
      toast(`Quotation ${created.id} created`)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not save — check connection'), 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleApprove() {
    if (!selected) return
    setSaving(true)
    try {
      const updated = await updateRecord<Quotation>('quotations', selected.id, { status: 'Approved' })
      Object.assign(selected, updated)
      setVersion((v) => v + 1)
      setSelected(null)
      toast(`Quotation ${selected.id} approved`)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not approve — check connection'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const subtotal = sampleQuotationItems.reduce((s, i) => s + i.qty * i.rate, 0)
  const gst = subtotal * 0.18
  const grand = subtotal + gst

  const columns: Column<Quotation>[] = [
    { key: 'id', header: 'Quotation No', render: (r) => <span className="font-mono text-xs text-ink-soft">{r.id}</span> },
    { key: 'customer', header: 'Customer', render: (r) => <span className="font-semibold">{r.customer}</span> },
    { key: 'project', header: 'Project' },
    { key: 'amount', header: 'Amount' },
    { key: 'gst', header: 'GST' },
    { key: 'total', header: 'Total', render: (r) => <span className="font-bold">{r.total}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'date', header: 'Date' },
  ]

  return (
    <div className="animate-fade">
      <PageHeader title="Quotations" subtitle="Create, approve and export customer quotations"
        actions={<button className="btn-primary" onClick={() => setAddOpen(true)}><Plus size={16} /> New Quotation</button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Total" value={quotations.length} tone="purple" />
        <StatCard label="Pending" value={quotations.filter((q) => q.status === 'Pending').length} tone="orange" />
        <StatCard label="Approved" value={quotations.filter((q) => q.status === 'Approved').length} tone="green" />
        <StatCard label="Draft" value={quotations.filter((q) => q.status === 'Draft').length} tone="blue" />
      </div>
      <DataTable columns={columns} rows={rows} searchKeys={['id', 'customer', 'project']}
        filters={[{ key: 'status', label: 'Status', options: ['Draft', 'Sent', 'Pending', 'Approved', 'Rejected'], value: status, onChange: setStatus }]}
        onRowClick={setSelected} />

      <Drawer open={!!selected} onClose={() => setSelected(null)} title={selected?.id ?? ''} subtitle={selected ? `${selected.customer} · ${selected.project}` : ''}
        footer={<><button className="btn-ghost" onClick={() => { window.print() }}><Download size={15} /> Export PDF</button><WriteOnly><button className="btn-primary disabled:opacity-50" disabled={saving || selected?.status === 'Approved'} onClick={handleApprove}>{saving ? 'Approving…' : selected?.status === 'Approved' ? 'Approved' : 'Approve'}</button></WriteOnly></>}>
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <StatusBadge status={selected.status} />
              <span className="text-2xs text-ink-soft">Dated {selected.date}</span>
            </div>
            <div className="card overflow-hidden">
              <table className="w-full">
                <thead className="bg-canvas/60 border-b border-hair">
                  <tr><th className="th">Item</th><th className="th text-center">Qty</th><th className="th text-right">Rate</th><th className="th text-right">Amount</th></tr>
                </thead>
                <tbody className="divide-y divide-hair">
                  {sampleQuotationItems.map((it) => (
                    <tr key={it.product}>
                      <td className="td">{it.product}</td>
                      <td className="td text-center">{it.qty}</td>
                      <td className="td text-right">{formatINR(it.rate)}</td>
                      <td className="td text-right font-semibold">{formatINR(it.qty * it.rate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-ink-soft"><span>Subtotal</span><span className="font-semibold text-ink">{formatINR(subtotal)}</span></div>
              <div className="flex justify-between text-ink-soft"><span>GST @ 18%</span><span className="font-semibold text-ink">{formatINR(gst)}</span></div>
              <div className="flex justify-between border-t border-hair pt-2 text-base"><span className="font-bold text-ink">Grand Total</span><span className="font-extrabold text-brand-blue">{formatINR(grand)}</span></div>
            </div>
          </div>
        )}
      </Drawer>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="New Quotation"
        footer={<><button className="btn-ghost" onClick={() => setAddOpen(false)}>Cancel</button><button className="btn-primary disabled:opacity-50" disabled={saving} onClick={handleCreate}>{saving ? 'Saving…' : 'Create Quotation'}</button></>}>
        <div className="space-y-3.5">
          <Labeled label="Customer *"><input className="input" value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} placeholder="Customer name" /></Labeled>
          <Labeled label="Project *"><input className="input" value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} placeholder="Project name" /></Labeled>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Base Amount (₹ Lakhs)"><input type="number" className="input" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="e.g. 50" /></Labeled>
            <Labeled label="Status"><select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Quotation['status'] })}><option>Draft</option><option>Pending</option><option>Sent</option></select></Labeled>
          </div>
        </div>
      </Modal>
    </div>
  )
}
