import { useState } from 'react'
import { Building2, Bell, Shield, SlidersHorizontal, Users } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import { useToast } from '../components/ui/Toast'
import { classNames } from '../lib/format'

const tabs = [
  { key: 'company', label: 'Company', icon: Building2 },
  { key: 'users', label: 'Users & Roles', icon: Users },
  { key: 'roles', label: 'Permissions', icon: Shield },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'app', label: 'Application', icon: SlidersHorizontal },
]

const roles = ['Admin', 'Sales Manager', 'Regional Manager', 'Sales Executive', 'Accounts', 'Operations']
const perms = ['View Dashboard', 'Manage Customers', 'Approve Quotations', 'Manage Targets', 'Export Reports', 'Manage Users']

function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange} className={classNames('h-5 w-9 rounded-full transition-colors relative', on ? 'bg-brand-blue' : 'bg-hair')}>
      <span className={classNames('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all', on ? 'left-4' : 'left-0.5')} />
    </button>
  )
}

export default function Settings() {
  const [tab, setTab] = useState('company')
  const [toggles, setToggles] = useState<Record<string, boolean>>({ email: true, sms: false, push: true, weekly: true })
  const toast = useToast()

  return (
    <div className="animate-fade">
      <PageHeader title="Settings" subtitle="Company configuration, users, roles and preferences" />
      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-4">
        <div className="card p-2 h-fit">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={classNames('w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors mb-0.5',
                tab === t.key ? 'bg-brand-blue text-white' : 'text-ink-soft hover:bg-canvas hover:text-ink')}>
              <t.icon size={16} /> {t.label}
            </button>
          ))}
        </div>

        <div className="card p-5">
          {tab === 'company' && (
            <form className="space-y-4 max-w-lg" onSubmit={(e) => { e.preventDefault(); toast('Company settings saved') }}>
              <h2 className="font-bold text-ink">Company Configuration</h2>
              <L label="Company Name"><input className="input" defaultValue="Castle Valves Pvt Ltd" /></L>
              <L label="Tagline"><input className="input" defaultValue="Flow • Control • Trust" /></L>
              <div className="grid grid-cols-2 gap-3">
                <L label="GSTIN"><input className="input" defaultValue="29ABCDE1234F1Z5" /></L>
                <L label="Currency"><select className="input"><option>₹ INR</option><option>$ USD</option></select></L>
              </div>
              <L label="Registered Address"><textarea className="input" rows={3} defaultValue="Plot 14, Industrial Estate, Pune 411019" /></L>
              <button className="btn-primary" type="submit">Save Changes</button>
            </form>
          )}

          {tab === 'users' && (
            <div>
              <h2 className="font-bold text-ink mb-3">Users & Roles</h2>
              <div className="space-y-2">
                {['S. Kumar – Sales Manager', 'Rahul Sharma – Sales Executive', 'Rohit Bansal – Accounts Manager', 'Priya Menon – Operations Lead'].map((u) => (
                  <div key={u} className="card px-3 py-2.5 flex items-center justify-between">
                    <span className="text-sm font-medium text-ink">{u}</span>
                    <button onClick={() => toast('Edit user (demo)')} className="chip bg-brand-blue/10 text-brand-blue">Edit</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'roles' && (
            <div className="overflow-x-auto">
              <h2 className="font-bold text-ink mb-3">Role Permissions</h2>
              <table className="w-full min-w-[640px]">
                <thead><tr className="border-b border-hair"><th className="th">Permission</th>{roles.map((r) => <th key={r} className="th text-center text-2xs">{r}</th>)}</tr></thead>
                <tbody className="divide-y divide-hair">
                  {perms.map((p, i) => (
                    <tr key={p}><td className="td font-medium">{p}</td>{roles.map((r, j) => (
                      <td key={r} className="td text-center">
                        <input type="checkbox" defaultChecked={j === 0 || (i < 4 && j < 3)} className="accent-brand-blue h-4 w-4" />
                      </td>
                    ))}</tr>
                  ))}
                </tbody>
              </table>
              <button onClick={() => toast('Permissions updated')} className="btn-primary mt-4">Save Permissions</button>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="space-y-3 max-w-md">
              <h2 className="font-bold text-ink mb-1">Notification Preferences</h2>
              {[['email', 'Email notifications'], ['sms', 'SMS alerts'], ['push', 'Push notifications'], ['weekly', 'Weekly summary report']].map(([k, label]) => (
                <div key={k} className="flex items-center justify-between card px-3 py-2.5">
                  <span className="text-sm text-ink">{label}</span>
                  <Toggle on={toggles[k]} onChange={() => { setToggles((p) => ({ ...p, [k]: !p[k] })); toast('Preference updated') }} />
                </div>
              ))}
            </div>
          )}

          {tab === 'app' && (
            <div className="space-y-4 max-w-md">
              <h2 className="font-bold text-ink">Application Settings</h2>
              <L label="Default Landing Page"><select className="input"><option>Dashboard</option><option>Sales Pipeline</option><option>Tasks</option></select></L>
              <L label="Date Format"><select className="input"><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option></select></L>
              <L label="Records per page"><select className="input"><option>8</option><option>15</option><option>25</option></select></L>
              <button onClick={() => toast('Settings saved')} className="btn-primary">Save</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function L({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="text-xs font-semibold text-ink mb-1.5 block">{label}</span>{children}</label>
}
