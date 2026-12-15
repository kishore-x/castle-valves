import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { employees } from '../data'
import type { Employee } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import { useToast } from '../components/ui/Toast'

export default function Employees() {
  const [dept, setDept] = useState('')
  const toast = useToast()
  const rows = useMemo(() => (dept ? employees.filter((e) => e.department === dept) : employees), [dept])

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
        actions={<button className="btn-primary" onClick={() => toast('Employee form (demo)')}><Plus size={16} /> Add Employee</button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Total" value={employees.length} tone="blue" />
        <StatCard label="Sales" value={employees.filter((e) => e.department === 'Sales').length} tone="green" />
        <StatCard label="Operations" value={employees.filter((e) => e.department === 'Operations').length} tone="orange" />
        <StatCard label="Accounts" value={employees.filter((e) => e.department === 'Accounts').length} tone="purple" />
      </div>
      <DataTable columns={columns} rows={rows} searchKeys={['name', 'role', 'region']}
        filters={[{ key: 'department', label: 'Department', options: ['Sales', 'Operations', 'Accounts'], value: dept, onChange: setDept }]} />
    </div>
  )
}
