import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import StatusBadge from '../components/ui/StatusBadge'
import { classNames } from '../lib/format'
import {
  accounts, contacts, crmLeads, getAccount, spName, inr, leadValue,
} from '../data/sales'

function StagePill({ stage }: { stage: string }) {
  const tone = stage === 'Won' ? 'green' : stage === 'Lost' ? 'red' : stage === 'Negotiation' || stage === 'Quotation' ? 'blue' : 'orange'
  return <StatusBadge status={stage} tone={tone as any} />
}

export default function Accounts() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'accounts' | 'contacts'>('accounts')

  // ---- Detail view ----
  if (id) {
    const a = getAccount(id)
    if (!a) {
      return (
        <div className="animate-fade">
          <PageHeader title="Account not found" />
          <button className="btn-ghost" onClick={() => navigate('/accounts')}><ArrowLeft size={15} /> Back</button>
        </div>
      )
    }
    const accLeads = crmLeads.filter((l) => l.accountId === a.id)
    const accContacts = contacts.filter((c) => c.accountId === a.id)
    return (
      <div className="animate-fade">
        <Link to="/accounts" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy-800 mb-3 hover:underline">
          <ArrowLeft size={15} /> Accounts
        </Link>
        <div className="card p-[18px] mb-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-ink-soft">{a.id}</span>
            <span className="chip bg-[#eef1f5] text-[#34465c] border-[#d9dfe7]">{a.vertical}</span>
          </div>
          <h1 className="text-[18px] font-bold text-ink mt-1 tracking-[-0.01em]">{a.name}</h1>
          <p className="text-sm text-ink-soft mt-1">{[a.city, a.country].filter(Boolean).join(', ')} · {a.website} · {a.domain}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 items-start">
          <section className="card">
            <div className="px-4 py-3 border-b border-hair"><h2 className="font-bold text-ink text-[15px]">Leads</h2></div>
            <table className="w-full">
              <thead><tr><th className="th">Lead</th><th className="th">Vertical</th><th className="th">Owner</th><th className="th">Stage</th><th className="th text-right">Value</th></tr></thead>
              <tbody>
                {accLeads.map((l) => (
                  <tr key={l.id} onClick={() => navigate(`/sales-pipeline/${l.id}`)} className="border-t border-hair hover:bg-[#f1f4f9] cursor-pointer">
                    <td className="td"><p className="font-mono text-2xs text-ink-soft">{l.id}</p><p className="font-semibold text-ink">{l.title}</p></td>
                    <td className="td whitespace-nowrap">{l.vertical}</td>
                    <td className="td whitespace-nowrap">{spName(l.ownerId)}</td>
                    <td className="td"><StagePill stage={l.stage} /></td>
                    <td className="td text-right tabular-nums">{inr(l.value)}</td>
                  </tr>
                ))}
                {!accLeads.length && <tr><td className="td text-ink-soft" colSpan={5}>No leads.</td></tr>}
              </tbody>
            </table>
          </section>

          <section className="card">
            <div className="px-4 py-3 border-b border-hair"><h2 className="font-bold text-ink text-[15px]">Contacts</h2></div>
            <div>
              {accContacts.map((c) => (
                <div key={c.id} className="px-4 py-3 border-b border-hair last:border-b-0">
                  <p className="font-semibold text-ink text-sm">{c.name}</p>
                  <p className="text-2xs text-ink-soft">{c.email} · {c.phone}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    )
  }

  // ---- List view ----
  const accRows = accounts.map((a) => {
    const ls = crmLeads.filter((l) => l.accountId === a.id)
    return {
      ...a,
      contactCount: contacts.filter((c) => c.accountId === a.id).length,
      openLeads: ls.filter((l) => leadValue(l.stage)).length,
      value: ls.filter((l) => leadValue(l.stage)).reduce((n, l) => n + l.value, 0),
      won: ls.filter((l) => l.stage === 'Won').length,
    }
  })

  return (
    <div className="animate-fade">
      <PageHeader
        title="Accounts & contacts"
        subtitle="Companies and people, built up automatically from enquiries and deduplicated by email domain and contact email."
      />

      <div className="flex items-center gap-6 border-b border-hair mb-5">
        <button onClick={() => setTab('accounts')} className={classNames('utab', tab === 'accounts' && 'utab-active')}>
          Accounts <span className="text-ink-soft font-semibold">{accounts.length}</span>
        </button>
        <button onClick={() => setTab('contacts')} className={classNames('utab', tab === 'contacts' && 'utab-active')}>
          Contacts <span className="text-ink-soft font-semibold">{contacts.length}</span>
        </button>
      </div>

      <div className="card overflow-hidden">
        {tab === 'accounts' ? (
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">Account</th><th className="th">Vertical</th><th className="th">Location</th>
                <th className="th text-right">Contacts</th><th className="th text-right">Open leads</th><th className="th text-right">Open value</th><th className="th text-right">Won</th>
              </tr>
            </thead>
            <tbody>
              {accRows.map((a) => (
                <tr key={a.id} onClick={() => navigate(`/accounts/${a.id}`)} className="border-t border-hair hover:bg-[#f1f4f9] cursor-pointer">
                  <td className="td"><p className="font-mono text-2xs text-ink-soft">{a.id}</p><p className="font-semibold text-ink">{a.name}</p></td>
                  <td className="td">{a.vertical}</td>
                  <td className="td whitespace-nowrap">{[a.city, a.country].filter(Boolean).join(', ')}</td>
                  <td className="td text-right tabular-nums">{a.contactCount}</td>
                  <td className="td text-right tabular-nums">{a.openLeads}</td>
                  <td className="td text-right tabular-nums">{inr(a.value)}</td>
                  <td className="td text-right tabular-nums">{a.won}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full">
            <thead><tr><th className="th">Name</th><th className="th">Email</th><th className="th">Phone</th><th className="th">Account</th><th className="th text-right">Leads</th></tr></thead>
            <tbody>
              {contacts.map((c) => {
                const acc = getAccount(c.accountId)
                return (
                  <tr key={c.id} onClick={() => navigate(`/accounts/${c.accountId}`)} className="border-t border-hair hover:bg-[#f1f4f9] cursor-pointer">
                    <td className="td font-semibold text-ink">{c.name}</td>
                    <td className="td">{c.email}</td>
                    <td className="td">{c.phone}</td>
                    <td className="td">{acc?.name}</td>
                    <td className="td text-right tabular-nums">{crmLeads.filter((l) => l.accountId === c.accountId).length}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
