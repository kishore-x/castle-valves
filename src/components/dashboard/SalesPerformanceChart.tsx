import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { BarChart3 } from 'lucide-react'
import { salesMonthly, salesQuarterly, salesYearly } from '../../data'
import CardShell from './CardShell'

type Range = 'Monthly' | 'Quarterly' | 'Yearly'

const dataMap = {
  Monthly: salesMonthly,
  Quarterly: salesQuarterly,
  Yearly: salesYearly,
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="card shadow-pop px-3 py-2 text-xs">
      <p className="font-semibold text-ink mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="flex items-center gap-1.5 text-ink-soft">
          <span className="h-2 w-2 rounded-sm" style={{ background: p.color }} />
          {p.name}: <span className="font-semibold text-ink">₹{p.value} Cr</span>
        </p>
      ))}
    </div>
  )
}

export default function SalesPerformanceChart() {
  const [range, setRange] = useState<Range>('Monthly')
  const data = dataMap[range]

  return (
    <CardShell
      title="Sales Performance"
      icon={<BarChart3 size={18} className="text-brand-blue" />}
      action={
        <div className="flex items-center gap-1 bg-canvas rounded-lg p-0.5">
          {(['Monthly', 'Quarterly', 'Yearly'] as Range[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-md transition-colors ${
                range === r ? 'bg-brand-blue text-white shadow-sm' : 'text-ink-soft hover:text-ink'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      }
      bodyClass="pt-5"
    >
      <div className="h-[278px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 18, right: 6, left: -18, bottom: 0 }} barGap={4} barCategoryGap="22%">
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EBF0F7" />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#68758A' }} axisLine={false} tickLine={false} />
            <YAxis
              tick={{ fontSize: 11, fill: '#68758A' }}
              axisLine={false}
              tickLine={false}
              domain={[0, 'dataMax + 0.5']}
              tickFormatter={(v) => `${v}`}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(23,105,210,0.05)' }} />
            <Legend
              verticalAlign="top"
              align="center"
              height={28}
              iconType="circle"
              iconSize={9}
              wrapperStyle={{ fontSize: 12, color: '#68758A', top: -8 }}
            />
            <Bar dataKey="sales" name="Sales" fill="#1769D2" radius={[4, 4, 0, 0]} maxBarSize={30}>
              <LabelList dataKey="sales" position="top" style={{ fontSize: 11, fill: '#15233D', fontWeight: 600 }} />
            </Bar>
            <Bar dataKey="target" name="Target" fill="#16A36A" radius={[4, 4, 0, 0]} maxBarSize={30}>
              <LabelList dataKey="target" position="top" style={{ fontSize: 11, fill: '#15233D', fontWeight: 600 }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="text-2xs text-ink-soft text-center mt-1">Values in ₹ Crore</p>
    </CardShell>
  )
}
