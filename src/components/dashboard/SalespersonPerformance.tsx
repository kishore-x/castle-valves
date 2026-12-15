import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users2 } from 'lucide-react'
import { salespersonPerf } from '../../data'
import CardShell from './CardShell'
import ProgressBar from '../ui/ProgressBar'

const ranges = ['This Month', 'Last Month', 'This Quarter', 'This Year']

export default function SalespersonPerformance() {
  const navigate = useNavigate()
  const [range, setRange] = useState('This Month')
  return (
    <CardShell
      title="Salesperson Performance"
      icon={<Users2 size={18} className="text-brand-blue" />}
      action={
        <select
          value={range}
          onChange={(e) => setRange(e.target.value)}
          className="text-xs font-semibold text-ink border border-hair rounded-lg px-2.5 py-1.5 bg-white outline-none focus:border-brand-blue"
        >
          {ranges.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      }
      bodyClass="!p-0"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px]">
          <thead className="bg-canvas/60 border-b border-hair">
            <tr>
              <th className="th">Salesperson</th>
              <th className="th text-center">Visits</th>
              <th className="th text-center">Enquiries</th>
              <th className="th text-center">Quotations</th>
              <th className="th text-right">Sales</th>
              <th className="th w-[140px]">Target %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hair">
            {salespersonPerf.map((p) => (
              <tr
                key={p.name}
                onClick={() => navigate('/sales-force')}
                className="cursor-pointer hover:bg-canvas/70"
              >
                <td className="td font-semibold whitespace-nowrap">{p.name}</td>
                <td className="td text-center text-ink-soft">{p.visits}</td>
                <td className="td text-center text-ink-soft">{p.enquiries}</td>
                <td className="td text-center text-ink-soft">{p.quotations}</td>
                <td className="td text-right font-semibold">{p.sales}</td>
                <td className="td">
                  <ProgressBar value={p.target} showLabel />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </CardShell>
  )
}
