import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { targets } from '../data'
import type { Target } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import ProgressBar from '../components/ui/ProgressBar'
import { useToast } from '../components/ui/Toast'

export default function TargetManagement() {
  const [region, setRegion] = useState('')
  const toast = useToast()
  const rows = useMemo(() => (region ? targets.filter((t) => t.region === region) : targets), [region])
  const avg = Math.round(targets.reduce((s, t) => s + t.pct, 0) / targets.length)

  const columns: Column<Target>[] = [
    { key: 'owner', header: 'Target Owner', render: (r) => <span className="font-semibold">{r.owner}</span> },
    { key: 'period', header: 'Period' },
    { key: 'region', header: 'Region' },
    { key: 'target', header: 'Target' },
    { key: 'achieved', header: 'Achieved', render: (r) => <span className="font-semibold">{r.achieved}</span> },
    { key: 'pct', header: 'Achievement', width: 'w-[150px]', render: (r) => <ProgressBar value={r.pct} showLabel /> },
  ]

  return (
    <div className="animate-fade">
      <PageHeader title="Target Management" subtitle="Individual, regional, monthly and quarterly targets"
        actions={<button className="btn-primary" onClick={() => toast('Set target (demo)')}><Plus size={16} /> Set Target</button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Active Targets" value={targets.length} tone="blue" />
        <StatCard label="Avg Achievement" value={`${avg}%`} tone="green" />
        <StatCard label="On Track (≥85%)" value={targets.filter((t) => t.pct >= 85).length} tone="green" />
        <StatCard label="At Risk (<80%)" value={targets.filter((t) => t.pct < 80).length} tone="red" />
      </div>
      <DataTable columns={columns} rows={rows} searchKeys={['owner', 'period']}
        filters={[{ key: 'region', label: 'Region', options: ['North', 'West', 'East', 'South'], value: region, onChange: setRegion }]} />
    </div>
  )
}
