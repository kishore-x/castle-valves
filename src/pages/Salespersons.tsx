import { useState } from 'react'
import { Plus } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Modal from '../components/ui/Modal'
import { Labeled } from './Customers'
import { useToast } from '../components/ui/Toast'
import { classNames } from '../lib/format'
import { salesTeam, salesEnquiries, createRecord, updateRecord } from '../data'
import { routingRules, initials } from '../data/sales'
import { writeErrorMessage } from '../lib/errors'

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={classNames('inline-flex h-5 w-9 items-center rounded-full transition-colors', on ? 'bg-navy-800' : 'bg-hair')}
    >
      <span className={classNames('h-4 w-4 rounded-full bg-white shadow transition-transform', on ? 'translate-x-4' : 'translate-x-0.5')} />
    </button>
  )
}

export default function Salespersons() {
  const toast = useToast()
  const [team, setTeam] = useState(salesTeam.map((s) => ({ ...s })))
  const [addOpen, setAddOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '' })

  const setActive = async (id: string, v: boolean) => {
    try {
      await updateRecord('sales_team', id, { active: v })
      setTeam((t) => t.map((s) => (s.id === id ? { ...s, active: v } : s)))
      const item = salesTeam.find((s) => s.id === id)
      if (item) item.active = v
      toast(v ? 'Enabled' : 'Disabled')
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not update — check connection'), 'error')
    }
  }
  const setFallback = async (id: string, v: boolean) => {
    try {
      const updates = team
        .filter((s) => s.id === id || (v && s.fallback))
        .map((s) => updateRecord('sales_team', s.id, { fallback: s.id === id ? v : false }))
      await Promise.all(updates)
      setTeam((t) => t.map((s) => ({ ...s, fallback: s.id === id ? v : v ? false : s.fallback })))
      for (const s of salesTeam) s.fallback = s.id === id ? v : v ? false : s.fallback
      toast('Fallback updated')
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not update — check connection'), 'error')
    }
  }

  async function handleCreate() {
    if (!form.name.trim() || !form.email.trim()) return toast('Name and email are required', 'info')
    setSaving(true)
    try {
      const created = await createRecord('sales_team', {
        id: `SP-${salesTeam.length + 1}`,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || '—',
        active: true,
        fallback: false,
      })
      salesTeam.push(created)
      setTeam((t) => [...t, created])
      setForm({ name: '', email: '', phone: '' })
      setAddOpen(false)
      toast(`Salesperson "${created.name}" added`)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not save — check connection'), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="animate-fade">
      <PageHeader
        title="Salespersons"
        subtitle="People who receive routed enquiries. Disable to stop new assignments; the fallback person receives enquiries with no matching rule."
        actions={<button className="btn-primary" onClick={() => setAddOpen(true)}><Plus size={16} /> Add salesperson</button>}
      />

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th className="th">Name</th><th className="th">Contact</th><th className="th">Industries routed</th>
              <th className="th text-right">Open</th><th className="th">Fallback</th><th className="th">Active</th>
            </tr>
          </thead>
          <tbody>
            {team.map((s) => {
              const industries = routingRules.filter((r) => r.salespersonId === s.id && r.active).map((r) => r.industry)
              const open = salesEnquiries.filter((e) => e.salesperson === s.name && !['Closed'].includes(e.status)).length
              return (
                <tr key={s.id} className="border-t border-hair">
                  <td className="td">
                    <div className="flex items-center gap-2.5">
                      <span className="h-8 w-8 rounded-full bg-navy text-white grid place-items-center text-2xs font-bold">{initials(s.name)}</span>
                      <div>
                        <p className="font-semibold text-ink">{s.name}</p>
                        <p className="text-2xs text-ink-soft">Vertical Sales Executive</p>
                      </div>
                    </div>
                  </td>
                  <td className="td"><p className="text-ink">{s.email}</p><p className="text-2xs text-ink-soft">{s.phone}</p></td>
                  <td className="td">
                    <div className="flex flex-wrap gap-1">
                      {industries.length ? industries.map((n) => (
                        <span key={n} className="chip bg-[#eceff4] text-[#5a6578] border-[#dde2ea]">{n}</span>
                      )) : <span className="text-ink-soft">—</span>}
                    </div>
                  </td>
                  <td className="td text-right tabular-nums font-semibold">{open}</td>
                  <td className="td"><Toggle on={s.fallback} onChange={(v) => setFallback(s.id, v)} /></td>
                  <td className="td"><Toggle on={s.active} onChange={(v) => setActive(s.id, v)} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Salesperson"
        footer={<><button className="btn-ghost" onClick={() => setAddOpen(false)}>Cancel</button><button className="btn-primary disabled:opacity-50" disabled={saving} onClick={handleCreate}>{saving ? 'Saving…' : 'Add Salesperson'}</button></>}>
        <div className="space-y-3.5">
          <Labeled label="Full Name *"><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Rohan Mehta" /></Labeled>
          <Labeled label="Email *"><input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="rohan@castlevalves.in" /></Labeled>
          <Labeled label="Phone"><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 …" /></Labeled>
        </div>
      </Modal>
    </div>
  )
}
