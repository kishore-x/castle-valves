import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { employees, createRecord } from '../data'
import type { Employee } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import Modal from '../components/ui/Modal'
import { Labeled } from './Customers'
import { useToast } from '../components/ui/Toast'
import { writeErrorMessage } from '../lib/errors'

export default function Employees() {
  const [dept, setDept] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [version, setVersion] = useState(0)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', department: 'Sales' as Employee['department'], role: '', phone: '', region: 'North', manager: 'S. Kumar' })
  const toast = useToast()
  const rows = useMemo(() => (dept ? employees.filter((e) => e.department === dept) : employees), [dept, version])

  async function handleCreate() {
    if (!form.name.trim() || !form.role.trim()) return toast('Name and role are required', 'info')
    setSaving(true)
    try {
      const created = await createRecord<Employee>('employees', {
        id: `EMP-${String(employees.length + 1).padStart(2, '0')}`,
        name: form.name.trim(),
        department: form.department,
        role: form.role.trim(),
        phone: form.phone.trim() || '—',
        region: form.region,
        manager: form.manager.trim() || 'S. Kumar',
      })
      employees.unshift(created)
      setVersion((v) => v + 1)
      setForm({ name: '', department: 'Sales', role: '', phone: '', region: 'North', manager: 'S. Kumar' })
      setAddOpen(false)
      toast(`Employee "${created.name}" added`)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not save — check connection'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const columns: Column<Employee>[] = [
    { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-ink-soft">{r.id}</span> },
    { key: 'name', header: 'Name', render: (r) => (
      <span className="flex items-center gap-2 font-semibold">
        <span className="h-7 w-7 rounded-full bg-navy text-white flex items-center justify-center text-2xs">{r.name.split(' ').map((n) => n[0]).join('')}</span>
        {r.name}
      </span>
    ) },
    { key: 'department', header: 'Department', render: (r) => <StatusBadge status={r.department} tone="blue" /> },
    { key: 'role', header: 'Role' },
    { key: 'phone', header: 'Contact' },
    { key: 'region', header: 'Region' },
    { key: 'manager', header: 'Reporting Manager' },
  ]

  return (
    <div className="animate-fade">
      <PageHeader title="Employees" subtitle="Employee register with roles and reporting structure"
        actions={<button className="btn-primary" onClick={() => setAddOpen(true)}><Plus size={16} /> Add Employee</button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Total" value={employees.length} tone="blue" />
        <StatCard label="Sales" value={employees.filter((e) => e.department === 'Sales').length} tone="green" />
        <StatCard label="Operations" value={employees.filter((e) => e.department === 'Operations').length} tone="orange" />
        <StatCard label="Accounts" value={employees.filter((e) => e.department === 'Accounts').length} tone="purple" />
      </div>
      <DataTable columns={columns} rows={rows} searchKeys={['name', 'role', 'region']}
        filters={[{ key: 'department', label: 'Department', options: ['Sales', 'Operations', 'Accounts'], value: dept, onChange: setDept }]} />

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Employee"
        footer={<><button className="btn-ghost" onClick={() => setAddOpen(false)}>Cancel</button><button className="btn-primary disabled:opacity-50" disabled={saving} onClick={handleCreate}>{saving ? 'Saving…' : 'Add Employee'}</button></>}>
        <div className="space-y-3.5">
          <Labeled label="Full Name *"><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Vikram Joshi" /></Labeled>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Department"><select className="input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value as Employee['department'] })}><option>Sales</option><option>Operations</option><option>Accounts</option></select></Labeled>
            <Labeled label="Region"><select className="input" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })}><option>North</option><option>West</option><option>East</option><option>South</option></select></Labeled>
          </div>
          <Labeled label="Role *"><input className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="e.g. Sales Executive" /></Labeled>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Phone"><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 …" /></Labeled>
            <Labeled label="Reporting Manager"><input className="input" value={form.manager} onChange={(e) => setForm({ ...form, manager: e.target.value })} /></Labeled>
          </div>
        </div>
      </Modal>
    </div>
  )
}
