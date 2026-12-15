import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { orders, createRecord } from '../data'
import type { Order } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import Modal from '../components/ui/Modal'
import { Labeled } from './Customers'
import { useToast } from '../components/ui/Toast'
import { writeErrorMessage } from '../lib/errors'

export default function Orders() {
  const [status, setStatus] = useState('')
  const [payment, setPayment] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [version, setVersion] = useState(0)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ poRef: '', customer: '', value: '', delivery: '', status: 'Processing' as Order['status'], payment: 'Pending' as Order['payment'] })
  const toast = useToast()
  const rows = useMemo(
    () => orders.filter((o) => (!status || o.status === status) && (!payment || o.payment === payment)),
    [status, payment, version]
  )

  async function handleCreate() {
    if (!form.poRef.trim() || !form.customer.trim()) return toast('PO reference and customer are required', 'info')
    setSaving(true)
    try {
      const created = await createRecord<Order>('orders', {
        id: `SO-${9020 + orders.length}`,
        poRef: form.poRef.trim(),
        customer: form.customer.trim(),
        value: form.value.trim() ? `₹${form.value.trim()} L` : '—',
        delivery: form.delivery || new Date(Date.now() + 21 * 864e5).toISOString().slice(0, 10),
        status: form.status,
        payment: form.payment,
      })
      orders.unshift(created)
      setVersion((v) => v + 1)
      setForm({ poRef: '', customer: '', value: '', delivery: '', status: 'Processing', payment: 'Pending' })
      setAddOpen(false)
      toast(`Order ${created.id} created`)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not save — check connection'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const columns: Column<Order>[] = [
    { key: 'id', header: 'Order No', render: (r) => <span className="font-mono text-xs text-ink-soft">{r.id}</span> },
    { key: 'poRef', header: 'PO Reference' },
    { key: 'customer', header: 'Customer', render: (r) => <span className="font-semibold">{r.customer}</span> },
    { key: 'value', header: 'Order Value', render: (r) => <span className="font-semibold">{r.value}</span> },
    { key: 'delivery', header: 'Delivery Date' },
    { key: 'status', header: 'Order Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'payment', header: 'Payment', render: (r) => <StatusBadge status={r.payment} tone={r.payment === 'Paid' ? 'green' : r.payment === 'Partial' ? 'orange' : 'red'} /> },
  ]

  return (
    <div className="animate-fade">
      <PageHeader title="Orders" subtitle="Sales order register, delivery and payment tracking"
        actions={<button className="btn-primary" onClick={() => setAddOpen(true)}><Plus size={16} /> New Order</button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Total Orders" value={orders.length} tone="green" />
        <StatCard label="In Production" value={orders.filter((o) => o.status === 'In Production').length} tone="orange" />
        <StatCard label="Dispatched" value={orders.filter((o) => o.status === 'Dispatched').length} tone="blue" />
        <StatCard label="Delivered" value={orders.filter((o) => o.status === 'Delivered').length} tone="green" />
      </div>
      <DataTable columns={columns} rows={rows} searchKeys={['id', 'poRef', 'customer']}
        filters={[
          { key: 'status', label: 'Status', options: ['Processing', 'In Production', 'Dispatched', 'Delivered'], value: status, onChange: setStatus },
          { key: 'payment', label: 'Payment', options: ['Paid', 'Partial', 'Pending'], value: payment, onChange: setPayment },
        ]} />

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="New Order"
        footer={<><button className="btn-ghost" onClick={() => setAddOpen(false)}>Cancel</button><button className="btn-primary disabled:opacity-50" disabled={saving} onClick={handleCreate}>{saving ? 'Saving…' : 'Create Order'}</button></>}>
        <div className="space-y-3.5">
          <Labeled label="PO Reference *"><input className="input" value={form.poRef} onChange={(e) => setForm({ ...form, poRef: e.target.value })} placeholder="e.g. PO/DLF/2026/88" /></Labeled>
          <Labeled label="Customer *"><input className="input" value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} placeholder="Customer name" /></Labeled>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Order Value (₹ Lakhs)"><input className="input" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="e.g. 42" /></Labeled>
            <Labeled label="Delivery Date"><input type="date" className="input" value={form.delivery} onChange={(e) => setForm({ ...form, delivery: e.target.value })} /></Labeled>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Status"><select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Order['status'] })}><option>Processing</option><option>In Production</option><option>Dispatched</option><option>Delivered</option></select></Labeled>
            <Labeled label="Payment"><select className="input" value={form.payment} onChange={(e) => setForm({ ...form, payment: e.target.value as Order['payment'] })}><option>Pending</option><option>Partial</option><option>Paid</option></select></Labeled>
          </div>
        </div>
      </Modal>
    </div>
  )
}
