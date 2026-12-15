import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Phone, MapPin, Building2, UserRound } from 'lucide-react'
import { customers } from '../data'
import type { Customer } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import Drawer from '../components/ui/Drawer'
import Modal from '../components/ui/Modal'
import { useToast } from '../components/ui/Toast'

export default function Customers() {
  const [params] = useSearchParams()
  const [category, setCategory] = useState(params.get('category') ?? '')
  const [selected, setSelected] = useState<Customer | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const toast = useToast()

  const rows = useMemo(
    () => (category ? customers.filter((c) => c.category === category) : customers),
    [category]
  )

  const columns: Column<Customer>[] = [
    { key: 'name', header: 'Customer', render: (r) => <span className="font-semibold text-ink">{r.name}</span> },
    { key: 'category', header: 'Category', render: (r) => <StatusBadge status={r.category} tone={r.category === 'Consultant' ? 'blue' : r.category === 'Contractor' ? 'green' : 'orange'} /> },
    { key: 'city', header: 'City' },
    { key: 'contact', header: 'Contact' },
    { key: 'salesperson', header: 'Salesperson' },
    { key: 'projects', header: 'Projects', className: 'text-center' },
    { key: 'value', header: 'Value', render: (r) => <span className="font-semibold">{r.value}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ]

  return (
    <div className="animate-fade">
      <PageHeader
        title="Customers"
        subtitle="Master register of consultants, contractors and dealers"
        actions={
          <button className="btn-primary" onClick={() => setAddOpen(true)}>
            <Plus size={16} /> Add Customer
          </button>
        }
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Total Customers" value={customers.length} tone="blue" />
        <StatCard label="Consultants" value={customers.filter((c) => c.category === 'Consultant').length} tone="blue" />
        <StatCard label="Contractors" value={customers.filter((c) => c.category === 'Contractor').length} tone="green" />
        <StatCard label="Dealers" value={customers.filter((c) => c.category === 'Dealer').length} tone="orange" />
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        searchKeys={['name', 'city', 'contact', 'salesperson']}
        filters={[
          {
            key: 'category',
            label: 'Category',
            options: ['Consultant', 'Contractor', 'Dealer'],
            value: category,
            onChange: setCategory,
          },
        ]}
        onRowClick={setSelected}
      />

      {/* Detail drawer */}
      <Drawer
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ''}
        subtitle={selected ? `${selected.id} · ${selected.category}` : ''}
        footer={
          <>
            <button className="btn-ghost" onClick={() => setSelected(null)}>Close</button>
            <button className="btn-primary" onClick={() => { toast('Customer record updated'); setSelected(null) }}>Edit Customer</button>
          </>
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <Field icon={<Building2 size={14} />} label="Category" value={selected.category} />
              <Field icon={<MapPin size={14} />} label="City" value={selected.city} />
              <Field icon={<UserRound size={14} />} label="Contact" value={selected.contact} />
              <Field icon={<Phone size={14} />} label="Phone" value={selected.phone} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <StatCard label="Projects" value={selected.projects} tone="blue" />
              <StatCard label="Lifetime Value" value={selected.value} tone="green" />
            </div>
            <div>
              <p className="text-2xs font-semibold uppercase tracking-wide text-ink-soft mb-2">Assigned Salesperson</p>
              <div className="card px-3 py-2.5 flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-full bg-navy text-white flex items-center justify-center text-xs font-bold">
                  {selected.salesperson.split(' ').map((n) => n[0]).join('')}
                </div>
                <span className="text-sm font-medium text-ink">{selected.salesperson}</span>
              </div>
            </div>
            <div>
              <p className="text-2xs font-semibold uppercase tracking-wide text-ink-soft mb-2">Interaction History</p>
              <div className="space-y-2">
                {['Quotation sent – HVAC valves', 'Site visit completed', 'Enquiry received'].map((t, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-ink-soft">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-blue" />
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Add modal */}
      <AddCustomerModal open={addOpen} onClose={() => setAddOpen(false)} onSave={() => { setAddOpen(false); toast('Customer added (demo)') }} />
    </div>
  )
}

function Field({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="card px-3 py-2.5">
      <p className="text-2xs font-semibold uppercase tracking-wide text-ink-soft flex items-center gap-1">{icon} {label}</p>
      <p className="text-sm font-medium text-ink mt-1">{value}</p>
    </div>
  )
}

function AddCustomerModal({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: () => void }) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Consultant')
  const [city, setCity] = useState('')
  const valid = name.trim() && city.trim()
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Customer"
      footer={
        <>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary disabled:opacity-50" disabled={!valid} onClick={onSave}>Save Customer</button>
        </>
      }
    >
      <div className="space-y-3.5">
        <Labeled label="Customer Name *">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Acme Engineering" />
          {!name.trim() && <p className="text-2xs text-brand-red mt-1">Name is required</p>}
        </Labeled>
        <div className="grid grid-cols-2 gap-3">
          <Labeled label="Category">
            <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Consultant</option><option>Contractor</option><option>Dealer</option>
            </select>
          </Labeled>
          <Labeled label="City *">
            <input className="input" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Pune" />
          </Labeled>
        </div>
        <Labeled label="Contact Person"><input className="input" placeholder="Full name" /></Labeled>
        <Labeled label="Phone"><input className="input" placeholder="+91 …" /></Labeled>
      </div>
    </Modal>
  )
}

export function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-ink mb-1.5 block">{label}</span>
      {children}
    </label>
  )
}
