import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { orders } from '../data'
import type { Order } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import { useToast } from '../components/ui/Toast'

export default function Orders() {
  const [status, setStatus] = useState('')
  const [payment, setPayment] = useState('')
  const toast = useToast()
  const rows = useMemo(
    () => orders.filter((o) => (!status || o.status === status) && (!payment || o.payment === payment)),
    [status, payment]
  )

  const columns: Column<Order>[] = [
    { key: 'id', header: 'Order No', render: (r) => <span className="font-mono text-xs text-ink-soft">{r.id}</span> },
    { key: 'poRef', header: 'PO Reference' },
    { key: 'customer', header: 'Customer', render: (r) => <span className="font-semibold">{r.customer}</span> },
    { key: 'value', header: 'Order Value', render: (r) => <span className="font-semibold">{r.value}</span> },
    { key: 'delivery', header: 'Delivery Date' },
    { key: 'status', header: 'Order Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'payment', header: 'Payment', render: (r) => <StatusBadge status={r.payment} tone={r.payment === 'Paid' ? 'green' : r.payment === 'Partial' ? 'orange' : 'red'} /> },
  ]

  return (
    <div className="animate-fade">
      <PageHeader title="Orders" subtitle="Sales order register, delivery and payment tracking"
        actions={<button className="btn-primary" onClick={() => toast('Order form (demo)')}><Plus size={16} /> New Order</button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Total Orders" value={orders.length} tone="green" />
        <StatCard label="In Production" value={orders.filter((o) => o.status === 'In Production').length} tone="orange" />
        <StatCard label="Dispatched" value={orders.filter((o) => o.status === 'Dispatched').length} tone="blue" />
        <StatCard label="Delivered" value={orders.filter((o) => o.status === 'Delivered').length} tone="green" />
      </div>
      <DataTable columns={columns} rows={rows} searchKeys={['id', 'poRef', 'customer']}
        filters={[
          { key: 'status', label: 'Status', options: ['Processing', 'In Production', 'Dispatched', 'Delivered'], value: status, onChange: setStatus },
          { key: 'payment', label: 'Payment', options: ['Paid', 'Partial', 'Pending'], value: payment, onChange: setPayment },
        ]} />
    </div>
  )
}
