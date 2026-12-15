import { Mail, Phone, MessageCircle, Users, FileText } from 'lucide-react'
import { communications, commTemplates } from '../data'
import type { CommMessage } from '../data'
import PageHeader from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import type { Column } from '../components/ui/DataTable'
import StatusBadge from '../components/ui/StatusBadge'
import { useToast } from '../components/ui/Toast'

const channelIcon: Record<string, any> = { Email: Mail, Call: Phone, WhatsApp: MessageCircle, Meeting: Users }

export default function Communication() {
  const toast = useToast()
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
        actions={<button className="btn-primary" onClick={() => toast('Compose (demo)')}><Mail size={16} /> New Message</button>} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <DataTable columns={columns} rows={communications} searchKeys={['customer', 'subject', 'by']} pageSize={8} />
        </div>
        <div className="card">
          <div className="px-4 py-3 border-b border-hair flex items-center gap-2">
            <FileText size={16} className="text-brand-purple" />
            <h2 className="font-bold text-ink text-[15px]">Templates</h2>
          </div>
          <div className="p-3 space-y-2">
            {commTemplates.map((t) => (
              <button key={t.id} onClick={() => toast(`Template "${t.name}" loaded`)} className="w-full text-left card px-3 py-2.5 hover:border-brand-blue/40">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-ink">{t.name}</span>
                  <StatusBadge status={t.channel} tone="blue" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
