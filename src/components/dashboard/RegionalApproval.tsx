import { useState } from 'react'
import { BarChart3 } from 'lucide-react'
import { regionalApproval } from '../../data'
import CardShell from './CardShell'
import { classNames } from '../../lib/format'

// Lightweight stylised India silhouette (not geographically exact — a clean
// decorative map with interactive regional markers, per the brief).
const INDIA_PATH =
  'M44 6 L52 10 L58 8 L62 14 L58 20 L64 24 L62 32 L68 36 L66 44 L72 50 L68 58 L70 66 L62 70 L58 64 L54 72 L50 86 L46 92 L42 84 L40 72 L34 66 L30 56 L24 52 L20 44 L26 40 L22 32 L28 28 L26 20 L34 18 L38 10 Z'

export default function RegionalApproval() {
  const [active, setActive] = useState<string | null>(null)
  const rows = active ? regionalApproval.filter((r) => r.region === active) : regionalApproval

  return (
    <CardShell title="Consultant Approval – Region Wise" icon={<BarChart3 size={18} className="text-brand-blue" />}>
      <div className="grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-4 items-center">
        {/* Map */}
        <div className="relative mx-auto">
          <svg viewBox="0 0 92 100" width="140" height="152" className="overflow-visible">
            <path d={INDIA_PATH} fill="#E8EFF8" stroke="#C7D6EA" strokeWidth="1" />
            {regionalApproval.map((r) => {
              const total = r.approved + r.pending + r.notApproved
              const isActive = active === r.region
              return (
                <g
                  key={r.region}
                  className="cursor-pointer"
                  onClick={() => setActive(isActive ? null : r.region)}
                >
                  <circle
                    cx={r.cx}
                    cy={r.cy}
                    r={isActive ? 7 : 5}
                    fill={isActive ? '#1769D2' : '#2E8FD6'}
                    opacity={active && !isActive ? 0.35 : 0.9}
                    className="transition-all"
                  />
                  <circle cx={r.cx} cy={r.cy} r={isActive ? 7 : 5} fill="none" stroke="#1769D2" strokeWidth="0.6" opacity="0.4">
                    <animate attributeName="r" from="5" to="11" dur="1.6s" repeatCount="indefinite" />
                    <animate attributeName="opacity" from="0.4" to="0" dur="1.6s" repeatCount="indefinite" />
                  </circle>
                  <text x={r.cx} y={r.cy - 9} textAnchor="middle" className="fill-ink" style={{ fontSize: 5, fontWeight: 700 }}>
                    {total}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-hair">
                <th className="th">Region</th>
                <th className="th text-center">Approved</th>
                <th className="th text-center">Pending</th>
                <th className="th text-center">Not Approved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hair">
              {rows.map((r) => (
                <tr
                  key={r.region}
                  onClick={() => setActive(active === r.region ? null : r.region)}
                  className={classNames('cursor-pointer hover:bg-canvas/70', active === r.region && 'bg-brand-blue/[0.04]')}
                >
                  <td className="td font-semibold">{r.region}</td>
                  <td className="td text-center text-brand-green font-semibold">{r.approved}</td>
                  <td className="td text-center text-brand-orange font-semibold">{r.pending}</td>
                  <td className="td text-center text-brand-red font-semibold">{r.notApproved}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {active && (
            <button onClick={() => setActive(null)} className="text-2xs font-semibold text-brand-blue mt-2 px-3">
              Clear filter ✕
            </button>
          )}
        </div>
      </div>
    </CardShell>
  )
}
