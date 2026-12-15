import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { purchaseEnquiries } from '../data'
import type { PurchaseEnquiry as PE } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import { useToast } from '../components/ui/Toast'

export default function PurchaseEnquiry() {
  const [status, setStatus] = useState('')
  const toast = useToast()
  const rows = useMemo(() => (status ? purchaseEnquiries.filter((e) => e.status === status) : purchaseEnquiries), [status])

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
        actions={<button className="btn-primary" onClick={() => toast('Purchase enquiry form (demo)')}><Plus size={16} /> New Purchase Enquiry</button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Total" value={purchaseEnquiries.length} tone="blue" />
        <StatCard label="Open" value={purchaseEnquiries.filter((e) => e.status === 'Open').length} tone="orange" />
        <StatCard label="Ordered" value={purchaseEnquiries.filter((e) => e.status === 'Ordered').length} tone="blue" />
        <StatCard label="Received" value={purchaseEnquiries.filter((e) => e.status === 'Received').length} tone="green" />
      </div>
      <DataTable columns={columns} rows={rows} searchKeys={['vendor', 'material']}
        filters={[{ key: 'status', label: 'Status', options: ['Open', 'Quoted', 'Ordered', 'Received'], value: status, onChange: setStatus }]} />
    </div>
  )
}
