import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { projects } from '../data'
import type { Project } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import Drawer from '../components/ui/Drawer'
import { useToast } from '../components/ui/Toast'

export default function Projects() {
  const [params] = useSearchParams()
  const [status, setStatus] = useState(params.get('status') ?? '')
  const [type, setType] = useState('')
  const [selected, setSelected] = useState<Project | null>(null)
  const toast = useToast()

  const rows = useMemo(
    () => projects.filter((p) => (!status || p.status === status) && (!type || p.type === type)),
    [status, type]
  )

  const columns: Column<Project>[] = [
    { key: 'name', header: 'Project', render: (r) => <span className="font-semibold">{r.name}</span> },
    { key: 'customer', header: 'Customer' },
    { key: 'type', header: 'Type', render: (r) => <StatusBadge status={r.type} tone="blue" /> },
    { key: 'value', header: 'Value', render: (r) => <span className="font-semibold">{r.value}</span> },
    { key: 'consultant', header: 'Consultant' },
    { key: 'stage', header: 'Stage' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'closure', header: 'Closure' },
  ]

  return (
    <div className="animate-fade">
      <PageHeader title="Projects" subtitle="Project register across all stages and approval states"
        actions={<button className="btn-primary" onClick={() => toast('Project form (demo)')}><Plus size={16} /> Add Project</button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Total Projects" value={projects.length} tone="blue" />
        <StatCard label="Approved" value={projects.filter((p) => p.status === 'Approved').length} tone="green" />
        <StatCard label="Pending" value={projects.filter((p) => p.status === 'Pending').length} tone="orange" />
        <StatCard label="Not Approved" value={projects.filter((p) => p.status === 'Not Approved').length} tone="red" />
      </div>
      <DataTable
        columns={columns}
        rows={rows}
        searchKeys={['name', 'customer', 'consultant', 'salesperson']}
        filters={[
          { key: 'status', label: 'Status', options: ['Approved', 'Pending', 'Not Approved'], value: status, onChange: setStatus },
          { key: 'type', label: 'Type', options: ['HVAC', 'PHE', 'Fire Fighting', 'Plumbing'], value: type, onChange: setType },
        ]}
        onRowClick={setSelected}
      />
      <Drawer open={!!selected} onClose={() => setSelected(null)} title={selected?.name ?? ''} subtitle={selected?.id}
        footer={<><button className="btn-ghost" onClick={() => setSelected(null)}>Close</button><button className="btn-primary" onClick={() => { toast('Status updated'); setSelected(null) }}>Update Status</button></>}>
        {selected && (
          <div className="space-y-3">
            {[
              ['Customer', selected.customer],
              ['Project Type', selected.type],
              ['Value', selected.value],
              ['Consultant', selected.consultant],
              ['Salesperson', selected.salesperson],
              ['Current Stage', selected.stage],
              ['Approval Status', selected.status],
              ['Expected Closure', selected.closure],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-hair pb-2">
                <span className="text-sm text-ink-soft">{k}</span>
                <span className="text-sm font-semibold text-ink">{v}</span>
              </div>
            ))}
          </div>
        )}
      </Drawer>
    </div>
  )
}
