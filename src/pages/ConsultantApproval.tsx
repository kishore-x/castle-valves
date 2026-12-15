import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, FileText, X } from 'lucide-react'
import { consultants, updateRecord } from '../data'
import type { Consultant } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import { useToast } from '../components/ui/Toast'
import { writeErrorMessage } from '../lib/errors'

export default function ConsultantApproval() {
  const [params] = useSearchParams()
  const [status, setStatus] = useState(params.get('status') ?? '')
  const [version, setVersion] = useState(0)
  const toast = useToast()
  const rows = useMemo(() => (status ? consultants.filter((c) => c.status === status) : consultants), [status, version])

  async function setDecision(r: Consultant, decision: 'Approved' | 'Rejected') {
    try {
      const updated = await updateRecord<Consultant>('consultants', r.id, { status: decision })
      Object.assign(r, updated)
      setVersion((v) => v + 1)
      toast(`${r.name} ${decision.toLowerCase()}`, decision === 'Rejected' ? 'info' : 'success')
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not update — check connection'), 'error')
    }
  }

  const columns: Column<Consultant>[] = [
    { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs text-ink-soft">{r.id}</span> },
    { key: 'name', header: 'Consultant', render: (r) => <span className="font-semibold">{r.name}</span> },
    { key: 'region', header: 'Region' },
    { key: 'specialisation', header: 'Specialisation' },
    { key: 'requestDate', header: 'Request Date' },
    { key: 'documents', header: 'Docs', render: (r) => <span className="inline-flex items-center gap-1 text-ink-soft"><FileText size={13} /> {r.documents}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Action',
      render: (r) =>
        r.status === 'Pending' ? (
          <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setDecision(r, 'Approved')} className="chip bg-brand-green/10 text-brand-green hover:bg-brand-green/20"><Check size={12} /> Approve</button>
            <button onClick={() => setDecision(r, 'Rejected')} className="chip bg-brand-red/10 text-brand-red hover:bg-brand-red/20"><X size={12} /> Reject</button>
          </div>
        ) : (
          <span className="text-2xs text-ink-soft">—</span>
        ),
    },
  ]

  return (
    <div className="animate-fade">
      <PageHeader title="Consultant Approval" subtitle="Approval requests, documents and history" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Total Consultants" value={consultants.length} tone="blue" />
        <StatCard label="Approved" value={consultants.filter((c) => c.status === 'Approved').length} tone="green" />
        <StatCard label="Pending" value={consultants.filter((c) => c.status === 'Pending').length} tone="orange" />
        <StatCard label="Rejected" value={consultants.filter((c) => c.status === 'Rejected').length} tone="red" />
      </div>
      <DataTable
        columns={columns}
        rows={rows}
        searchKeys={['name', 'region', 'specialisation']}
        filters={[{ key: 'status', label: 'Status', options: ['Approved', 'Pending', 'Rejected'], value: status, onChange: setStatus }]}
      />
    </div>
  )
}
