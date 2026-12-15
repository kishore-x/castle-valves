import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { leads } from '../data'
import type { Lead } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import Drawer from '../components/ui/Drawer'
import Modal from '../components/ui/Modal'
import { Labeled } from './Customers'
import { useToast } from '../components/ui/Toast'

export default function Leads() {
  const [status, setStatus] = useState('')
  const [selected, setSelected] = useState<Lead | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const toast = useToast()
  const rows = useMemo(() => (status ? leads.filter((l) => l.status === status) : leads), [status])

  const columns: Column<Lead>[] = [
    { key: 'id', header: 'Lead ID', render: (r) => <span className="font-mono text-xs text-ink-soft">{r.id}</span> },
    { key: 'name', header: 'Name', render: (r) => <span className="font-semibold">{r.name}</span> },
    { key: 'company', header: 'Company' },
    { key: 'source', header: 'Source' },
    { key: 'assignedTo', header: 'Assigned To' },
    { key: 'value', header: 'Value', render: (r) => <span className="font-semibold">{r.value}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'followUp', header: 'Follow-up' },
  ]

  return (
    <div className="animate-fade">
      <PageHeader
        title="Leads"
        subtitle="Capture, qualify and convert incoming leads"
        actions={<button className="btn-primary" onClick={() => setAddOpen(true)}><Plus size={16} /> New Lead</button>}
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Total Leads" value={leads.length} tone="blue" />
        <StatCard label="Qualified" value={leads.filter((l) => l.status === 'Qualified').length} tone="cyan" />
        <StatCard label="Converted" value={leads.filter((l) => l.status === 'Converted').length} tone="green" />
        <StatCard label="Lost" value={leads.filter((l) => l.status === 'Lost').length} tone="red" />
      </div>
      <DataTable
        columns={columns}
        rows={rows}
        searchKeys={['name', 'company', 'assignedTo']}
        filters={[{ key: 'status', label: 'Status', options: ['New', 'Contacted', 'Qualified', 'Proposal', 'Converted', 'Lost'], value: status, onChange: setStatus }]}
        onRowClick={setSelected}
      />

      <Drawer
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ''}
        subtitle={selected ? `${selected.id} · ${selected.company}` : ''}
        footer={
          <>
            <button className="btn-ghost" onClick={() => setSelected(null)}>Close</button>
            <button className="btn-primary" onClick={() => { toast('Lead converted to project'); setSelected(null) }}>Convert to Project</button>
          </>
        }
      >
        {selected && (
          <div className="space-y-3">
            {[
              ['Source', selected.source],
              ['Assigned To', selected.assignedTo],
              ['Estimated Value', selected.value],
              ['Follow-up Date', selected.followUp],
              ['Status', selected.status],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-hair pb-2">
                <span className="text-sm text-ink-soft">{k}</span>
                <span className="text-sm font-semibold text-ink">{v}</span>
              </div>
            ))}
          </div>
        )}
      </Drawer>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="New Lead"
        footer={<><button className="btn-ghost" onClick={() => setAddOpen(false)}>Cancel</button><button className="btn-primary" onClick={() => { setAddOpen(false); toast('Lead created (demo)') }}>Create Lead</button></>}>
        <div className="space-y-3.5">
          <Labeled label="Contact Name"><input className="input" placeholder="Full name" /></Labeled>
          <Labeled label="Company"><input className="input" placeholder="Company name" /></Labeled>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Source"><select className="input"><option>Website</option><option>Referral</option><option>Exhibition</option><option>Cold Call</option><option>LinkedIn</option></select></Labeled>
            <Labeled label="Est. Value"><input className="input" placeholder="₹ in Lakhs" /></Labeled>
          </div>
          <Labeled label="Assign To"><select className="input"><option>Rahul Sharma</option><option>Amit Kumar</option><option>Neha Singh</option><option>Sandeep Verma</option></select></Labeled>
        </div>
      </Modal>
    </div>
  )
}
