import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, ChevronRight } from 'lucide-react'
import { salesEnquiries, salesTeam, createRecord } from '../data'
import type { Enquiry } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import Modal from '../components/ui/Modal'
import { Labeled } from './Customers'
import { useToast } from '../components/ui/Toast'
import { writeErrorMessage } from '../lib/errors'

export default function SalesEnquiry() {
  const [status, setStatus] = useState('')
  const [industry, setIndustry] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [version, setVersion] = useState(0)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ customer: '', industry: 'HVAC & Building Services', product: '', value: '', salesperson: '' })
  const navigate = useNavigate()
  const toast = useToast()
  const rows = useMemo(
    () => salesEnquiries.filter((e) => (!status || e.status === status) && (!industry || e.industry === industry)),
    [status, industry, version]
  )
  const industries = Array.from(new Set(salesEnquiries.map((e) => e.industry)))

  async function handleCreate() {
    if (!form.customer.trim() || !form.product.trim()) return toast('Customer and product requirement are required', 'info')
    setSaving(true)
    try {
      const assigned = !!form.salesperson
      const created = await createRecord<Enquiry>('sales_enquiries', {
        id: `ENQ-${2050 + salesEnquiries.length}`,
        customer: form.customer.trim(),
        industry: form.industry,
        product: form.product.trim(),
        value: form.value.trim() ? `₹${form.value.trim()} L` : '—',
        salesperson: form.salesperson || 'Unassigned',
        assigned,
        status: assigned ? 'Open' : 'Manual Review',
        received: new Date().toISOString().slice(0, 10),
        summary: form.product.trim(),
        crmLead: '—',
      })
      salesEnquiries.unshift(created)
      setVersion((v) => v + 1)
      setForm({ customer: '', industry: 'HVAC & Building Services', product: '', value: '', salesperson: '' })
      setAddOpen(false)
      toast(`Enquiry ${created.id} created`)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not save — check connection'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const columns: Column<Enquiry>[] = [
    { key: 'id', header: 'Enquiry No', render: (r) => <span className="font-mono text-xs text-ink-soft">{r.id}</span> },
    { key: 'customer', header: 'Customer', render: (r) => <span className="font-semibold">{r.customer}</span> },
    { key: 'industry', header: 'Industry', render: (r) => <StatusBadge status={r.industry} tone="blue" /> },
    { key: 'product', header: 'Product Requirement' },
    { key: 'value', header: 'Est. Value', render: (r) => <span className="font-semibold">{r.value}</span> },
    { key: 'salesperson', header: 'Handled By', render: (r) => (r.assigned ? r.salesperson : <span className="text-brand-orange font-semibold">Unassigned</span>) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} tone={r.status === 'Manual Review' ? 'orange' : undefined} /> },
    { key: 'go', header: '', render: () => <ChevronRight size={16} className="text-ink-soft" /> },
  ]

  return (
    <div className="animate-fade">
      <PageHeader title="Sales Enquiry" subtitle="Enquiries routed by industry — open one for its full timeline and handling"
        actions={<button className="btn-primary" onClick={() => setAddOpen(true)}><Plus size={16} /> New Enquiry</button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Total Enquiries" value={salesEnquiries.length} tone="cyan" />
        <StatCard label="Assigned" value={salesEnquiries.filter((e) => e.assigned).length} tone="green" />
        <StatCard label="Manual Review" value={salesEnquiries.filter((e) => !e.assigned).length} tone="orange" />
        <StatCard label="Quoted" value={salesEnquiries.filter((e) => e.status === 'Quoted').length} tone="blue" />
      </div>
      <DataTable
        columns={columns}
        rows={rows}
        searchKeys={['id', 'customer', 'product', 'salesperson']}
        filters={[
          { key: 'status', label: 'Status', options: ['Open', 'In Progress', 'Quoted', 'Closed', 'Manual Review'], value: status, onChange: setStatus },
          { key: 'industry', label: 'Industry', options: industries, value: industry, onChange: setIndustry },
        ]}
        onRowClick={(r) => navigate(`/sales-enquiry/${r.id}`)}
      />

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="New Sales Enquiry"
        footer={<><button className="btn-ghost" onClick={() => setAddOpen(false)}>Cancel</button><button className="btn-primary disabled:opacity-50" disabled={saving} onClick={handleCreate}>{saving ? 'Saving…' : 'Create Enquiry'}</button></>}>
        <div className="space-y-3.5">
          <Labeled label="Customer *"><input className="input" value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} placeholder="Customer name" /></Labeled>
          <Labeled label="Product Requirement *"><input className="input" value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} placeholder="e.g. PICV & Balancing Valves" /></Labeled>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Industry">
              <select className="input" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })}>
                {(industries.length ? industries : ['HVAC & Building Services', 'Power & Energy', 'Oil & Gas', 'Water & Wastewater', 'Fire Fighting']).map((ind) => <option key={ind}>{ind}</option>)}
              </select>
            </Labeled>
            <Labeled label="Est. Value (₹ Lakhs)"><input className="input" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="e.g. 35" /></Labeled>
          </div>
          <Labeled label="Assign Salesperson (optional)">
            <select className="input" value={form.salesperson} onChange={(e) => setForm({ ...form, salesperson: e.target.value })}>
              <option value="">Leave Unassigned (Manual Review)</option>
              {salesTeam.filter((s) => s.active).map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select>
          </Labeled>
        </div>
      </Modal>
    </div>
  )
}
