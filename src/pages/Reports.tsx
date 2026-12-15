import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Download } from 'lucide-react'
import { salesMonthly, customerSegments, projectStatus, regionalApproval, primaryKpis, orders, quotations } from '../data'
import PageHeader, { StatCard } from '../components/ui/PageHeader'
import CardShell from '../components/dashboard/CardShell'
import { useToast } from '../components/ui/Toast'
import { parseValue } from '../lib/format'

const reportTabs = ['Sales', 'Projects', 'Regional', 'Customers']

export default function Reports() {
  const [tab, setTab] = useState('Sales')
  const toast = useToast()

  const regionData = regionalApproval.map((r) => ({ name: r.region, Approved: r.approved, Pending: r.pending, 'Not Approved': r.notApproved }))

  // These four were hardcoded strings. Derive them from the same live figures
  // the dashboard uses so the page cannot drift from the data behind it.
  const kpi = (id: string) => primaryKpis.find((k) => k.id === id)?.value ?? '—'
  const conversion = quotations.length
    ? `${Math.round((orders.length / quotations.length) * 100)}%`
    : '—'
  const avgDeal = orders.length
    ? `₹${(orders.reduce((a, o) => a + parseValue(o.value), 0) / orders.length / 1e5).toFixed(0)} L`
    : '—'

  function exportCsv() {
    const datasets: Record<string, Record<string, unknown>[]> = {
      Sales: salesMonthly,
      Projects: projectStatus,
      Regional: regionData,
      Customers: customerSegments,
    }
    const rows = datasets[tab] ?? []
    if (!rows.length) return
    const headers = Object.keys(rows[0])
    const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? '')).join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `castle-valves-${tab.toLowerCase()}-report.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast(`${tab} report exported`)
  }

  return (
    <div className="animate-fade">
      <PageHeader title="Reports & Analytics" subtitle="Sales, project, regional and conversion analytics"
        actionsNeedWrite={false}
        actions={<button className="btn-primary" onClick={exportCsv}><Download size={16} /> Export</button>} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="MTD Sales" value={kpi('sales')} tone="blue" />
        <StatCard label="Pipeline" value={kpi('pipeline')} tone="purple" />
        <StatCard label="Conversion" value={conversion} tone="green" />
        <StatCard label="Avg Deal" value={avgDeal} tone="orange" />
      </div>

      <div className="flex items-center gap-6 border-b border-hair mb-5">
        {reportTabs.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`utab ${tab === t ? 'utab-active' : ''}`}>{t}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {tab === 'Sales' && (
          <>
            <CardShell title="Sales vs Target Trend">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={salesMonthly} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EBF0F7" />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#68758A' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#68758A' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #DCE4EF' }} />
                    <Legend iconType="circle" iconSize={9} wrapperStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="sales" name="Sales" stroke="#1769D2" strokeWidth={2.5} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="target" name="Target" stroke="#16A36A" strokeWidth={2.5} strokeDasharray="5 4" dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardShell>
            <CardShell title="Monthly Sales (₹ Cr)">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesMonthly} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EBF0F7" />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#68758A' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#68758A' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #DCE4EF' }} cursor={{ fill: 'rgba(23,105,210,0.05)' }} />
                    <Bar dataKey="sales" name="Sales" fill="#1769D2" radius={[4, 4, 0, 0]} maxBarSize={34} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardShell>
          </>
        )}
        {tab === 'Projects' && (
          <CardShell title="Project Status Distribution" className="lg:col-span-2">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={projectStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={(e: any) => `${e.name} (${e.pct}%)`} labelLine={false} style={{ fontSize: 12 }}>
                    {projectStatus.map((s) => <Cell key={s.name} fill={s.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #DCE4EF' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardShell>
        )}
        {tab === 'Regional' && (
          <CardShell title="Regional Approval Breakdown" className="lg:col-span-2">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={regionData} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EBF0F7" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#68758A' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#68758A' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #DCE4EF' }} cursor={{ fill: 'rgba(23,105,210,0.05)' }} />
                  <Legend iconType="circle" iconSize={9} wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="Approved" stackId="a" fill="#16A36A" radius={[0, 0, 0, 0]} maxBarSize={44} />
                  <Bar dataKey="Pending" stackId="a" fill="#F59E0B" maxBarSize={44} />
                  <Bar dataKey="Not Approved" stackId="a" fill="#E24C4B" radius={[4, 4, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardShell>
        )}
        {tab === 'Customers' && (
          <CardShell title="Customer Segmentation" className="lg:col-span-2">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={customerSegments} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} label={(e: any) => `${e.name} (${e.pct}%)`} labelLine={false} style={{ fontSize: 12 }}>
                    {customerSegments.map((s) => <Cell key={s.name} fill={s.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #DCE4EF' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardShell>
        )}
      </div>
    </div>
  )
}
