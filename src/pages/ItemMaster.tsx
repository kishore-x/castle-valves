import { useMemo, useState } from 'react'
import { Search, Package } from 'lucide-react'
import PageHeader, { KpiStrip } from '../components/ui/PageHeader'
import StatusBadge from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'
import { catalog, categories, fmtPrice } from '../data/catalog'

export default function ItemMaster() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase()
    return catalog.filter((c) => {
      if (cat && c.category !== cat) return false
      if (!t) return true
      return `${c.code} ${c.name} ${c.body} ${c.category}`.toLowerCase().includes(t)
    })
  }, [q, cat])

  const avg = Math.round(catalog.reduce((s, c) => s + c.unitPrice, 0) / catalog.length)

  return (
    <div className="animate-fade">
      <PageHeader
        title="Product item master"
        subtitle="Predefined valve catalogue with list prices. Enquiries are matched against this to auto-build quotations."
      />

      <KpiStrip
        items={[
          { label: 'Catalogue items', value: String(catalog.length) },
          { label: 'Product families', value: String(categories.length) },
          { label: 'Avg. list price', value: fmtPrice(avg) },
          { label: 'GST', value: '18%', sub: 'HSN 8481' },
        ]}
      />

      <div className="flex flex-wrap items-center gap-2 mt-5 mb-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search code, description, material…" className="input !h-10 pl-9 w-full" />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="input !h-10">
          <option value="">All families</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <section className="card overflow-hidden">
        {rows.length ? (
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">Code</th><th className="th">Product</th><th className="th">Family</th>
                <th className="th">Size</th><th className="th">Rating</th><th className="th">Body</th>
                <th className="th">Ends</th><th className="th text-right">List price</th><th className="th text-right">Lead</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.code} className="border-t border-hair hover:bg-[#f1f4f9]">
                  <td className="td font-mono text-2xs text-ink-soft">{c.code}</td>
                  <td className="td">
                    <div className="flex items-center gap-2">
                      <span className="h-6 w-6 rounded bg-[#eceff4] grid place-items-center text-ink-soft shrink-0"><Package size={13} /></span>
                      <span className="text-sm text-ink">{c.name}</span>
                    </div>
                  </td>
                  <td className="td"><StatusBadge status={c.category} tone="blue" /></td>
                  <td className="td text-sm">{c.dn ? `DN${c.dn}` : '—'}</td>
                  <td className="td text-sm">{c.pn}</td>
                  <td className="td text-sm">{c.body}</td>
                  <td className="td text-sm text-ink-soft">{c.ends}</td>
                  <td className="td text-right font-semibold text-ink tabular-nums">{fmtPrice(c.unitPrice)}</td>
                  <td className="td text-right text-sm text-ink-soft whitespace-nowrap">{c.leadDays} d</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState title="No items match your search." />
        )}
      </section>
    </div>
  )
}
