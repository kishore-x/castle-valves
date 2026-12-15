import { useState } from 'react'
import { Mail, Phone, MessageCircle, Users, FileText } from 'lucide-react'
import { communications, commTemplates, CURRENT_USER, createRecord } from '../data'
import type { CommMessage } from '../data'
import PageHeader from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import Modal from '../components/ui/Modal'
import { Labeled } from './Customers'
import { useToast } from '../components/ui/Toast'
import { writeErrorMessage } from '../lib/errors'

const channelIcon: Record<string, any> = { Email: Mail, Call: Phone, WhatsApp: MessageCircle, Meeting: Users }

export default function Communication() {
  const toast = useToast()
  const [composeOpen, setComposeOpen] = useState(false)
  const [version, setVersion] = useState(0)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ channel: 'Email' as CommMessage['channel'], customer: '', subject: '', by: CURRENT_USER })

  async function handleSend() {
    if (!form.customer.trim() || !form.subject.trim()) return toast('Customer and subject are required', 'info')
    setSaving(true)
    try {
      const created = await createRecord<CommMessage>('communications', {
        id: `CM-${Date.now()}`,
        channel: form.channel,
        customer: form.customer.trim(),
        subject: form.subject.trim(),
        by: form.by,
        date: new Date().toISOString().slice(0, 10),
      })
      communications.unshift(created)
      setVersion((v) => v + 1)
      setForm({ channel: 'Email', customer: '', subject: '', by: CURRENT_USER })
      setComposeOpen(false)
      toast(`${created.channel} logged for ${created.customer}`)
    } catch (err) {
      toast(writeErrorMessage(err, 'Could not save — check connection'), 'error')
    } finally {
      setSaving(false)
    }
  }
  const columns: Column<CommMessage>[] = [
    { key: 'channel', header: 'Channel', render: (r) => {
      const Icon = channelIcon[r.channel]
      return <span className="inline-flex items-center gap-1.5 font-medium"><Icon size={14} className="text-brand-blue" /> {r.channel}</span>
    } },
    { key: 'customer', header: 'Customer', render: (r) => <span className="font-semibold">{r.customer}</span> },
    { key: 'subject', header: 'Subject' },
    { key: 'by', header: 'By' },
    { key: 'date', header: 'Date' },
  ]

  return (
    <div className="animate-fade">
      <PageHeader title="Communication" subtitle="Customer communication history, follow-ups and templates"
        actions={<button className="btn-primary" onClick={() => setComposeOpen(true)}><Mail size={16} /> New Message</button>} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2" key={version}>
          <DataTable columns={columns} rows={communications} searchKeys={['customer', 'subject', 'by']} pageSize={8} />
        </div>
        <div className="card">
          <div className="px-4 py-3 border-b border-hair flex items-center gap-2">
            <FileText size={16} className="text-brand-purple" />
            <h2 className="font-bold text-ink text-[15px]">Templates</h2>
          </div>
          <div className="p-3 space-y-2">
            {commTemplates.map((t) => (
              <button key={t.id} onClick={() => { setForm({ ...form, channel: t.channel as CommMessage['channel'], subject: t.name }); setComposeOpen(true) }} className="w-full text-left card px-3 py-2.5 hover:border-brand-blue/40">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-ink">{t.name}</span>
                  <StatusBadge status={t.channel} tone="blue" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <Modal open={composeOpen} onClose={() => setComposeOpen(false)} title="Log / Send Communication"
        footer={<><button className="btn-ghost" onClick={() => setComposeOpen(false)}>Cancel</button><button className="btn-primary disabled:opacity-50" disabled={saving} onClick={handleSend}>{saving ? 'Saving…' : 'Send & Log'}</button></>}>
        <div className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Channel"><select className="input" value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value as CommMessage['channel'] })}><option>Email</option><option>Call</option><option>WhatsApp</option><option>Meeting</option></select></Labeled>
            <Labeled label="Logged By"><input className="input" value={form.by} onChange={(e) => setForm({ ...form, by: e.target.value })} /></Labeled>
          </div>
          <Labeled label="Customer *"><input className="input" value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} placeholder="Customer name" /></Labeled>
          <Labeled label="Subject / Summary *"><input className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Quotation follow-up" /></Labeled>
        </div>
      </Modal>
    </div>
  )
}
