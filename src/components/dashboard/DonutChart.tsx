import { useNavigate } from 'react-router-dom'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { ReactNode } from 'react'
import CardShell from './CardShell'

interface Segment {
  name: string
  value: number
  pct: number
  color: string
  to?: string
}

export default function DonutChart({
  title,
  icon,
  segments,
  centerValue,
  centerLabel,
}: {
  title: string
  icon?: ReactNode
  segments: Segment[]
  centerValue: number | string
  centerLabel: string
}) {
  const navigate = useNavigate()
  return (
    <CardShell title={title} icon={icon}>
      <div className="flex items-center gap-3">
        <div className="relative h-[168px] w-[168px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={segments}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={54}
                outerRadius={78}
                paddingAngle={2}
                stroke="none"
                onClick={(d: any) => d?.payload?.to && navigate(d.payload.to)}
                className="cursor-pointer outline-none"
              >
                {segments.map((s) => (
                  <Cell key={s.name} fill={s.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v: any, n: any) => [`${v}`, n]}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #DCE4EF' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[26px] font-extrabold text-ink leading-none">{centerValue}</span>
            <span className="text-[10px] text-ink-soft mt-1 text-center leading-tight max-w-[70px]">{centerLabel}</span>
          </div>
        </div>

        <div className="flex-1 space-y-2.5">
          {segments.map((s) => (
            <button
              key={s.name}
              onClick={() => s.to && navigate(s.to)}
              className="w-full flex items-center gap-2.5 text-left group"
            >
              <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: s.color }} />
              <span className="text-[12.5px] text-ink-soft group-hover:text-ink flex-1 truncate">{s.name}</span>
              <span className="text-[12.5px] font-bold text-ink">
                {s.value}{' '}
                <span className="text-ink-soft font-medium">({s.pct}%)</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </CardShell>
  )
}
