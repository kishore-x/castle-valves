import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import StatusBadge from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'
import { useToast } from '../components/ui/Toast'
import { salesEnquiries, salesTeam, assignmentHistory, updateRecord, type Enquiry } from '../data'
import { initials } from '../data/sales'
import { writeErrorMessage } from '../lib/errors'

function MiniCard({ e, onOpen, assign, onAssign }: { e: Enquiry; onOpen: () => void; assign?: boolean; onAssign?: (e: Enquiry, salesperson: string) => void }) {
  return (
    <div onClick={onOpen} className="rounded-md border border-hair bg-white p-2.5 shadow-card cursor-pointer hover:border-navy-800/40">
      <div className="flex items-center gap-2">
        <span className="font-mono text-2xs text-ink-soft">{e.id}</span>
        <span className="flex-1" />
        <StatusBadge status={e.status} />
      </div>
      <p className="font-semibold text-ink text-[12.5px] mt-1">{e.customer}</p>
      <p className="text-2xs text-ink-soft">{e.industry} · {e.product}</p>
      {assign && (
        <div className="mt-2" onClick={(ev) => ev.stopPropagation()}>
          <select
            defaultValue=""
            onChange={(ev) => ev.target.value && onAssign?.(e, ev.target.value)}
            className="input !h-8 text-[12.5px]"
          >
            <option value="">Assign to…</option>
            {salesTeam.filter((s) => s.active).map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
          </select>
        </div>
      )}
    </div>
  )
}

export default function SalesForce() {
  const navigate = useNavigate()
  const toast = useToast()
  const [, setVersion] = useState(0)
  const open = (id: string) => navigate(`/sales-enquiry/${id}`)
  const unassigned = salesEnquiries.filter((e) => !e.assigned)
  const [history, setHistory] = useState(assignmentHistory)

  async function handleAssign(e: Enquiry, salesperson: string) {
    try {
      const updated = await updateRecord<Enquiry>('sales_enquiries', e.id, {
        assigned: true,
        salesperson,
        status: e.status === 'Manual Review' ? 'Open' : e.status,
      })
      Object.assign(e, updated)
      setHistory((h) => [{ when: 'Just now', enquiry: e.id, from: e.salesperson || 'Unassigned', to: salesperson, method: 'Manual', by: 'S. Kumar', reason: 'Queue assignment' }, ...h])
      setVersion((v) => v + 1)
      toast(`Assigned ${e.id} to ${salesperson}`)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not assign — check connection'), 'error')
    }
  }

  return (
    <div className="animate-fade">
      <PageHeader
        title="Sales assignments"
        subtitle="Enquiries routed by industry. Unassigned items wait here for a human decision."
      />

      {/* Routing board */}
      <div className="flex gap-3 overflow-x-auto pb-2 mb-5">
        {/* Unassigned lane */}
        <div className="w-[250px] shrink-0 rounded-md bg-[#fff8dc] border border-dashed border-[#e8cf7a] p-2.5">
          <div className="flex items-center gap-2 px-1 pb-2.5">
            <span className="h-7 w-7 rounded-full bg-[#b25e09] text-white grid place-items-center text-xs font-bold">?</span>
            <div>
              <p className="font-bold text-ink text-sm leading-tight">Unassigned queue</p>
              <p className="text-2xs text-ink-soft">{unassigned.length} waiting</p>
            </div>
          </div>
          <div className="space-y-2">
            {unassigned.length ? unassigned.map((e) => <MiniCard key={e.id} e={e} onOpen={() => open(e.id)} assign onAssign={handleAssign} />) : <p className="text-2xs text-ink-soft px-1">Queue is clear.</p>}
          </div>
        </div>

        {/* Per-salesperson lanes */}
        {salesTeam.map((s) => {
          const ls = salesEnquiries.filter((e) => e.salesperson === s.name && e.status !== 'Closed')
          return (
            <div key={s.id} className="w-[250px] shrink-0 rounded-md bg-[#eceff4] p-2.5">
              <div className="flex items-center gap-2 px-1 pb-2.5">
                <span className={`h-7 w-7 rounded-full grid place-items-center text-2xs font-bold text-white ${s.active ? 'bg-navy-800' : 'bg-[#c5ccd8]'}`}>{initials(s.name)}</span>
                <div className="min-w-0">
                  <p className="font-bold text-ink text-sm leading-tight truncate">{s.name}</p>
                  <p className="text-2xs text-ink-soft">{ls.length} open{s.fallback ? ' · fallback' : ''}</p>
                </div>
              </div>
              <div className="space-y-2">
                {ls.length ? ls.map((e) => <MiniCard key={e.id} e={e} onOpen={() => open(e.id)} />) : <p className="text-2xs text-ink-soft px-1">No open enquiries.</p>}
              </div>
            </div>
          )
        })}
      </div>

      {/* Assignment history */}
      <section className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-hair"><h2 className="font-bold text-ink text-[15px]">Assignment history</h2></div>
        {history.length ? (
          <table className="w-full">
            <thead>
              <tr><th className="th">When</th><th className="th">Enquiry</th><th className="th">From</th><th className="th">To</th><th className="th">Method</th><th className="th">By</th><th className="th">Reason</th></tr>
            </thead>
            <tbody>
              {history.map((h, i) => (
                <tr key={i} onClick={() => open(h.enquiry)} className="border-t border-hair hover:bg-[#f1f4f9] cursor-pointer">
                  <td className="td whitespace-nowrap tabular-nums text-sm">{h.when}</td>
                  <td className="td font-mono text-2xs text-ink-soft">{h.enquiry}</td>
                  <td className="td">{h.from}</td>
                  <td className="td font-semibold text-ink">{h.to}</td>
                  <td className="td"><StatusBadge status={h.method} tone={h.method === 'Auto' ? 'blue' : 'purple'} /></td>
                  <td className="td">{h.by}</td>
                  <td className="td text-sm text-ink-soft">{h.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState title="No assignments yet." />
        )}
      </section>
    </div>
  )
}
