import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { projects, createRecord, updateRecord } from '../data'
import type { Project } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import Drawer from '../components/ui/Drawer'
import Modal from '../components/ui/Modal'
import { Labeled } from './Customers'
import { useToast } from '../components/ui/Toast'
import { writeErrorMessage } from '../lib/errors'

export default function Projects() {
  const [params] = useSearchParams()
  const [status, setStatus] = useState(params.get('status') ?? '')
  const [type, setType] = useState('')
  const [selected, setSelected] = useState<Project | null>(null)
  const [nextStatus, setNextStatus] = useState<Project['status']>('Approved')
  const [addOpen, setAddOpen] = useState(false)
  const [version, setVersion] = useState(0)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', customer: '', type: 'HVAC' as Project['type'], value: '', consultant: '', salesperson: 'Rahul Sharma', closure: '' })
  const toast = useToast()

  const rows = useMemo(
    () => projects.filter((p) => (!status || p.status === status) && (!type || p.type === type)),
    [status, type, version]
  )

  async function handleCreate() {
    if (!form.name.trim() || !form.customer.trim()) return toast('Project name and customer are required', 'info')
    setSaving(true)
    try {
      const created = await createRecord<Project>('projects', {
        name: form.name.trim(),
        customer: form.customer.trim(),
        type: form.type,
        value: form.value.trim() ? `₹ ${form.value.trim()}` : '—',
        consultant: form.consultant.trim() || 'TBD',
        salesperson: form.salesperson,
        stage: 'Enquiry',
        status: 'Pending',
        closure: form.closure || new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
      })
      projects.unshift(created)
      setVersion((v) => v + 1)
      setForm({ name: '', customer: '', type: 'HVAC', value: '', consultant: '', salesperson: 'Rahul Sharma', closure: '' })
      setAddOpen(false)
      toast(`Project "${created.name}" created`)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not save — check connection'), 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleUpdateStatus() {
    if (!selected) return
    setSaving(true)
    try {
      const updated = await updateRecord<Project>('projects', selected.id, { status: nextStatus })
      Object.assign(selected, updated)
      setVersion((v) => v + 1)
      setSelected(null)
      toast(`Status updated to ${nextStatus}`)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not update — check connection'), 'error')
    } finally {
      setSaving(false)
    }
  }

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
        actions={<button className="btn-primary" onClick={() => setAddOpen(true)}><Plus size={16} /> Add Project</button>} />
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
        onRowClick={(r) => { setSelected(r); setNextStatus(r.status) }}
      />
      <Drawer open={!!selected} onClose={() => setSelected(null)} title={selected?.name ?? ''} subtitle={selected?.id}
        footer={<><button className="btn-ghost" onClick={() => setSelected(null)}>Close</button><button className="btn-primary disabled:opacity-50" disabled={saving} onClick={handleUpdateStatus}>{saving ? 'Saving…' : 'Update Status'}</button></>}>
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
            <Labeled label="Change Approval Status">
              <select className="input" value={nextStatus} onChange={(e) => setNextStatus(e.target.value as Project['status'])}>
                <option>Approved</option>
                <option>Pending</option>
                <option>Not Approved</option>
              </select>
            </Labeled>
          </div>
        )}
      </Drawer>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Project"
        footer={<><button className="btn-ghost" onClick={() => setAddOpen(false)}>Cancel</button><button className="btn-primary disabled:opacity-50" disabled={saving} onClick={handleCreate}>{saving ? 'Saving…' : 'Create Project'}</button></>}>
        <div className="space-y-3.5">
          <Labeled label="Project Name *"><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. AIIMS Delhi – HVAC" /></Labeled>
          <Labeled label="Customer *"><input className="input" value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} placeholder="Customer name" /></Labeled>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Type"><select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Project['type'] })}><option>HVAC</option><option>PHE</option><option>Fire Fighting</option><option>Plumbing</option></select></Labeled>
            <Labeled label="Est. Value"><input className="input" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="e.g. 95 L" /></Labeled>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Consultant"><input className="input" value={form.consultant} onChange={(e) => setForm({ ...form, consultant: e.target.value })} placeholder="Consultant name" /></Labeled>
            <Labeled label="Expected Closure"><input type="date" className="input" value={form.closure} onChange={(e) => setForm({ ...form, closure: e.target.value })} /></Labeled>
          </div>
        </div>
      </Modal>
    </div>
  )
}
