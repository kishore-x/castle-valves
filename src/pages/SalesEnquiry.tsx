import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, ChevronRight } from 'lucide-react'
import { salesEnquiries } from '../data'
import type { Enquiry } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import { useToast } from '../components/ui/Toast'

export default function SalesEnquiry() {
  const [status, setStatus] = useState('')
  const [industry, setIndustry] = useState('')
  const navigate = useNavigate()
  const toast = useToast()
  const rows = useMemo(
    () => salesEnquiries.filter((e) => (!status || e.status === status) && (!industry || e.industry === industry)),
    [status, industry]
  )
  const industries = Array.from(new Set(salesEnquiries.map((e) => e.industry)))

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
        actions={<button className="btn-primary" onClick={() => toast('Enquiry form (demo)')}><Plus size={16} /> New Enquiry</button>} />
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
    </div>
  )
}
