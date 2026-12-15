import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { tasks, alerts } from '../data'
import type { Task } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import { useToast } from '../components/ui/Toast'
import { classNames } from '../lib/format'

const prioTone: Record<string, string> = {
  High: 'bg-brand-red/10 text-brand-red',
  Medium: 'bg-brand-orange/10 text-[#B7791F]',
  Low: 'bg-brand-green/10 text-brand-green',
}

export default function TaskCentre() {
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const toast = useToast()
  const rows = useMemo(
    () => tasks.filter((t) => (!status || t.status === status) && (!priority || t.priority === priority)),
    [status, priority]
  )

  const columns: Column<Task>[] = [
    { key: 'title', header: 'Task', render: (r) => <span className="font-semibold">{r.title}</span> },
    { key: 'owner', header: 'Owner' },
    { key: 'due', header: 'Due Date' },
    { key: 'priority', header: 'Priority', render: (r) => <span className={classNames('chip w-[60px] justify-center', prioTone[r.priority])}>{r.priority}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'actions', header: '', render: (r) => (
      <button onClick={(e) => { e.stopPropagation(); toast(`"${r.title}" marked done`) }} className="chip bg-brand-green/10 text-brand-green hover:bg-brand-green/20">Mark Done</button>
    ) },
  ]

  return (
    <div className="animate-fade">
      <PageHeader title="Task & Alert Centre" subtitle="Assigned tasks, due dates and priority actions"
        actions={<button className="btn-primary" onClick={() => toast('New task (demo)')}><Plus size={16} /> New Task</button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Total Tasks" value={tasks.length} tone="blue" />
        <StatCard label="Overdue" value={tasks.filter((t) => t.status === 'Overdue').length} tone="red" />
        <StatCard label="In Progress" value={tasks.filter((t) => t.status === 'In Progress').length} tone="orange" />
        <StatCard label="Done" value={tasks.filter((t) => t.status === 'Done').length} tone="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <DataTable columns={columns} rows={rows} searchKeys={['title', 'owner']}
            filters={[
              { key: 'status', label: 'Status', options: ['Open', 'In Progress', 'Done', 'Overdue'], value: status, onChange: setStatus },
              { key: 'priority', label: 'Priority', options: ['High', 'Medium', 'Low'], value: priority, onChange: setPriority },
            ]} pageSize={6} />
        </div>
        <div className="card">
          <div className="px-4 py-3 border-b border-hair"><h2 className="font-bold text-ink text-[15px]">Active Alerts</h2></div>
          <div className="divide-y divide-hair">
            {alerts.map((a) => (
              <div key={a.id} className="flex items-center gap-2.5 px-4 py-2.5">
                <span className={classNames('chip w-[58px] justify-center shrink-0', prioTone[a.priority])}>{a.priority}</span>
                <span className="flex-1 text-[13px] text-ink">{a.text}</span>
                <span className="text-2xs text-ink-soft shrink-0">{a.age}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
