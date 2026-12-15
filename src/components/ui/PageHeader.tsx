import type { ReactNode } from 'react'
import { useCanWrite } from '../../auth'

export default function PageHeader({
  title,
  subtitle,
  actions,
  // Page actions are assumed to create or change records, so they are hidden
  // from roles the server would 403. Set false for read-only actions (export).
  actionsNeedWrite = true,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
  actionsNeedWrite?: boolean
}) {
  const canWrite = useCanWrite()
  const showActions = actions && (canWrite || !actionsNeedWrite)
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
      <div>
        <h1 className="text-[30px] font-extrabold text-ink tracking-[-0.025em] leading-[1.1]">{title}</h1>
        {subtitle && <p className="text-[15px] text-[#3f4349] mt-1.5">{subtitle}</p>}
      </div>
      {showActions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}

// Shivam v2 KPI strip: one bordered panel, divided cells, big bold values.
export interface KpiCell {
  label: string
  value: string | number
  sub?: string
  subRed?: boolean
  onClick?: () => void
}
export function KpiStrip({ items }: { items: KpiCell[] }) {
  return (
    <div
      className="grid rounded-md border border-hair overflow-hidden mb-6 shadow-card"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((k, i) => (
        <div
          key={i}
          onClick={k.onClick}
          className={`px-6 py-5 border-r border-hair last:border-r-0 ${k.onClick ? 'cursor-pointer hover:bg-canvas' : ''}`}
        >
          <p className="text-[13.5px] font-semibold text-ink">{k.label}</p>
          <p className="text-[30px] font-extrabold text-ink tracking-[-0.02em] mt-1.5 leading-none">{k.value}</p>
          {k.sub && <p className={`text-[12.5px] mt-2 ${k.subRed ? 'text-brand-red font-semibold' : 'text-ink-soft'}`}>{k.sub}</p>}
        </div>
      ))}
    </div>
  )
}

// Shivam v2 KPI cell: label on top, big bold value underneath.
export function StatCard({
  label,
  value,
  tone = 'blue',
  sub,
}: {
  label: string
  value: string | number
  tone?: 'blue' | 'green' | 'orange' | 'red' | 'purple' | 'cyan'
  sub?: string
}) {
  const map: Record<string, string> = {
    blue: 'text-ink',
    green: 'text-brand-green',
    orange: 'text-brand-orange',
    red: 'text-brand-red',
    purple: 'text-brand-purple',
    cyan: 'text-brand-cyan',
  }
  return (
    <div className="card px-5 py-4">
      <p className="text-[13.5px] font-semibold text-ink">{label}</p>
      <p className={`text-[28px] font-extrabold mt-1.5 tracking-[-0.02em] leading-none ${map[tone]}`}>{value}</p>
      {sub && <p className="text-[12.5px] text-ink-soft mt-2">{sub}</p>}
    </div>
  )
}
