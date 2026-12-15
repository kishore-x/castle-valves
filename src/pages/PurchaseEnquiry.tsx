import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { purchaseEnquiries, createRecord } from '../data'
import type { PurchaseEnquiry as PE } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import Modal from '../components/ui/Modal'
import { Labeled } from './Customers'
import { useToast } from '../components/ui/Toast'
import { writeErrorMessage } from '../lib/errors'

export default function PurchaseEnquiry() {
  const [status, setStatus] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [version, setVersion] = useState(0)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ vendor: '', material: '', qty: '', value: '', status: 'Open' as PE['status'] })
  const toast = useToast()
  const rows = useMemo(() => (status ? purchaseEnquiries.filter((e) => e.status === status) : purchaseEnquiries), [status, version])

  async function handleCreate() {
    if (!form.vendor.trim() || !form.material.trim()) return toast('Vendor and material are required', 'info')
    setSaving(true)
    try {
      const created = await createRecord<PE>('purchase_enquiries', {
        id: `PE-${3010 + purchaseEnquiries.length}`,
        vendor: form.vendor.trim(),
        material: form.material.trim(),
        qty: form.qty.trim() || '1 lot',
        value: form.value.trim() ? `₹${form.value.trim()} L` : '—',
        status: form.status,
        date: new Date().toISOString().slice(0, 10),
      })
      purchaseEnquiries.unshift(created)
      setVersion((v) => v + 1)
      setForm({ vendor: '', material: '', qty: '', value: '', status: 'Open' })
      setAddOpen(false)
      toast(`Purchase enquiry ${created.id} created`)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not save — check connection'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const columns: Column<PE>[] = [
    { key: 'id', header: 'PE No', render: (r) => <span className="font-mono text-xs text-ink-soft">{r.id}</span> },
    { key: 'vendor', header: 'Vendor', render: (r) => <span className="font-semibold">{r.vendor}</span> },
    { key: 'material', header: 'Material Requirement' },
    { key: 'qty', header: 'Quantity' },
    { key: 'value', header: 'Value', render: (r) => <span className="font-semibold">{r.value}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'date', header: 'Date' },
  ]

  return (
    <div className="animate-fade">
      <PageHeader title="Purchase Enquiry" subtitle="Vendor material requirements and procurement status"
        actions={<button className="btn-primary" onClick={() => setAddOpen(true)}><Plus size={16} /> New Purchase Enquiry</button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Total" value={purchaseEnquiries.length} tone="blue" />
        <StatCard label="Open" value={purchaseEnquiries.filter((e) => e.status === 'Open').length} tone="orange" />
        <StatCard label="Ordered" value={purchaseEnquiries.filter((e) => e.status === 'Ordered').length} tone="blue" />
        <StatCard label="Received" value={purchaseEnquiries.filter((e) => e.status === 'Received').length} tone="green" />
      </div>
      <DataTable columns={columns} rows={rows} searchKeys={['vendor', 'material']}
        filters={[{ key: 'status', label: 'Status', options: ['Open', 'Quoted', 'Ordered', 'Received'], value: status, onChange: setStatus }]} />

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="New Purchase Enquiry"
        footer={<><button className="btn-ghost" onClick={() => setAddOpen(false)}>Cancel</button><button className="btn-primary disabled:opacity-50" disabled={saving} onClick={handleCreate}>{saving ? 'Saving…' : 'Create Enquiry'}</button></>}>
        <div className="space-y-3.5">
          <Labeled label="Vendor *"><input className="input" value={form.vendor} onChange={(e) => setForm({ ...form, vendor: e.target.value })} placeholder="Vendor name" /></Labeled>
          <Labeled label="Material Requirement *"><input className="input" value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} placeholder="e.g. SS316 Castings" /></Labeled>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Quantity"><input className="input" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} placeholder="e.g. 500 Nos" /></Labeled>
            <Labeled label="Est. Value (₹ Lakhs)"><input className="input" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="e.g. 12" /></Labeled>
          </div>
        </div>
      </Modal>
    </div>
  )
}
