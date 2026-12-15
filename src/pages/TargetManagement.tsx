import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { targets, createRecord } from '../data'
import type { Target } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import ProgressBar from '../components/ui/ProgressBar'
import Modal from '../components/ui/Modal'
import { Labeled } from './Customers'
import { useToast } from '../components/ui/Toast'
import { writeErrorMessage } from '../lib/errors'

export default function TargetManagement() {
  const [region, setRegion] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [version, setVersion] = useState(0)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ owner: '', period: 'Dec 2026', region: 'North', target: '', achieved: '0' })
  const toast = useToast()
  const rows = useMemo(() => (region ? targets.filter((t) => t.region === region) : targets), [region, version])
  const avg = targets.length ? Math.round(targets.reduce((s, t) => s + t.pct, 0) / targets.length) : 0

  async function handleCreate() {
    if (!form.owner.trim() || !form.target.trim()) return toast('Owner and target amount are required', 'info')
    const tgtNum = Number(form.target) || 1
    const achNum = Number(form.achieved) || 0
    const pct = Math.min(100, Math.round((achNum / tgtNum) * 100))
    setSaving(true)
    try {
      const created = await createRecord<Target>('targets', {
        owner: form.owner.trim(),
        period: form.period.trim() || 'Dec 2026',
        region: form.region,
        target: `₹${tgtNum} L`,
        achieved: `₹${achNum} L`,
        pct,
      })
      targets.unshift(created)
      setVersion((v) => v + 1)
      setForm({ owner: '', period: 'Dec 2026', region: 'North', target: '', achieved: '0' })
      setAddOpen(false)
      toast(`Target set for ${created.owner}`)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not save — check connection'), 'error')
    } finally {
      setSaving(false)
    }
  }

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
        actions={<button className="btn-primary" onClick={() => setAddOpen(true)}><Plus size={16} /> Set Target</button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Active Targets" value={targets.length} tone="blue" />
        <StatCard label="Avg Achievement" value={`${avg}%`} tone="green" />
        <StatCard label="On Track (≥85%)" value={targets.filter((t) => t.pct >= 85).length} tone="green" />
        <StatCard label="At Risk (<80%)" value={targets.filter((t) => t.pct < 80).length} tone="red" />
      </div>
      <DataTable columns={columns} rows={rows} searchKeys={['owner', 'period']}
        filters={[{ key: 'region', label: 'Region', options: ['North', 'West', 'East', 'South'], value: region, onChange: setRegion }]} />

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Set Target"
        footer={<><button className="btn-ghost" onClick={() => setAddOpen(false)}>Cancel</button><button className="btn-primary disabled:opacity-50" disabled={saving} onClick={handleCreate}>{saving ? 'Saving…' : 'Save Target'}</button></>}>
        <div className="space-y-3.5">
          <Labeled label="Target Owner *"><input className="input" value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} placeholder="Salesperson or Region" /></Labeled>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Period"><input className="input" value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} placeholder="e.g. Dec 2026" /></Labeled>
            <Labeled label="Region"><select className="input" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })}><option>North</option><option>West</option><option>East</option><option>South</option></select></Labeled>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Target (₹ Lakhs) *"><input type="number" className="input" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} placeholder="e.g. 50" /></Labeled>
            <Labeled label="Achieved (₹ Lakhs)"><input type="number" className="input" value={form.achieved} onChange={(e) => setForm({ ...form, achieved: e.target.value })} placeholder="0" /></Labeled>
          </div>
        </div>
      </Modal>
    </div>
  )
}
