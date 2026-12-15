import { useNavigate } from 'react-router-dom'
import { Filter } from 'lucide-react'
import { pipelineFunnel } from '../../data'
import CardShell from './CardShell'

export default function SalesPipelineFunnel() {
  const navigate = useNavigate()
  const max = pipelineFunnel[0].value

  return (
    <CardShell title="Sales Pipeline" icon={<Filter size={18} className="text-brand-blue" />}>
      <div className="space-y-1.5">
        {pipelineFunnel.map((s) => {
          const width = 40 + (s.value / max) * 60 // 40%..100%
          return (
            <button
              key={s.stage}
              onClick={() => navigate(s.to)}
              className="w-full group flex items-center gap-3"
            >
              <div className="flex-1 flex justify-center">
                <div
                  className="relative h-9 rounded-md flex items-center justify-between px-3.5 text-white text-[12.5px] font-semibold transition-all group-hover:brightness-110"
                  style={{ width: `${width}%`, background: s.color }}
                >
                  <span>{s.stage}</span>
                  <span className="font-bold">{s.value}</span>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </CardShell>
  )
}
