import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronDown, ChevronUp, ChevronsUpDown, Search } from 'lucide-react'
import { classNames } from '../../lib/format'
import EmptyState from './EmptyState'

export interface Column<T> {
  key: string
  header: string
  render?: (row: T) => ReactNode
  sortValue?: (row: T) => string | number
  className?: string
  width?: string
}

interface Filter {
  key: string
  label: string
  options: string[]
  value: string
  onChange: (v: string) => void
}

export default function DataTable<T extends Record<string, any>>({
  columns,
  rows,
  searchKeys,
  filters,
  onRowClick,
  pageSize = 8,
  rightSlot,
  dense = false,
}: {
  columns: Column<T>[]
  rows: T[]
  searchKeys?: (keyof T)[]
  filters?: Filter[]
  onRowClick?: (row: T) => void
  pageSize?: number
  rightSlot?: ReactNode
  dense?: boolean
}) {
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    let data = [...rows]
    if (query && searchKeys) {
      const q = query.toLowerCase()
      data = data.filter((r) => searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(q)))
    }
    if (sortKey) {
      const col = columns.find((c) => c.key === sortKey)
      data.sort((a, b) => {
        const va = col?.sortValue ? col.sortValue(a) : (a[sortKey] as any)
        const vb = col?.sortValue ? col.sortValue(b) : (b[sortKey] as any)
        if (va < vb) return sortDir === 'asc' ? -1 : 1
        if (va > vb) return sortDir === 'asc' ? 1 : -1
        return 0
      })
    }
    return data
  }, [rows, query, searchKeys, sortKey, sortDir, columns])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, totalPages)
  const pageRows = filtered.slice((current - 1) * pageSize, current * pageSize)

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  return (
    <div className="card overflow-hidden">
      {(searchKeys || filters || rightSlot) && (
        <div className="flex flex-wrap items-center gap-2 px-4 py-3 border-b border-hair">
          {searchKeys && (
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPage(1)
                }}
                placeholder="Search…"
                className="input pl-9 py-1.5"
              />
            </div>
          )}
          {filters?.map((f) => (
            <select
              key={f.key}
              value={f.value}
              onChange={(e) => {
                f.onChange(e.target.value)
                setPage(1)
              }}
              className="input w-auto py-1.5 text-ink-soft font-medium"
            >
              <option value="">{f.label}: All</option>
              {f.options.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          ))}
          <div className="ml-auto flex items-center gap-2">{rightSlot}</div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead className="bg-canvas/60 border-b border-hair">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={classNames('th select-none', c.width)}>
                  <button
                    onClick={() => c.sortValue || c.key in (rows[0] ?? {}) ? toggleSort(c.key) : undefined}
                    className="inline-flex items-center gap-1 hover:text-ink"
                  >
                    {c.header}
                    {sortKey === c.key ? (
                      sortDir === 'asc' ? (
                        <ChevronUp size={12} />
                      ) : (
                        <ChevronDown size={12} />
                      )
                    ) : (
                      <ChevronsUpDown size={12} className="opacity-30" />
                    )}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-hair">
            {pageRows.map((row, i) => (
              <tr
                key={i}
                onClick={() => onRowClick?.(row)}
                className={classNames(
                  'transition-colors',
                  onRowClick && 'cursor-pointer hover:bg-canvas/70',
                  dense ? '' : ''
                )}
              >
                {columns.map((c) => (
                  <td key={c.key} className={classNames('td', c.className)}>
                    {c.render ? c.render(row) : String(row[c.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {pageRows.length === 0 && <EmptyState hint="Try adjusting your search or filters." />}
      </div>

      {filtered.length > pageSize && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-hair text-sm text-ink-soft">
          <span>
            Showing {(current - 1) * pageSize + 1}–{Math.min(current * pageSize, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              disabled={current === 1}
              onClick={() => setPage(current - 1)}
              className="btn-ghost py-1 px-2.5 disabled:opacity-40"
            >
              Prev
            </button>
            <span className="px-2 font-medium text-ink">
              {current} / {totalPages}
            </span>
            <button
              disabled={current === totalPages}
              onClick={() => setPage(current + 1)}
              className="btn-ghost py-1 px-2.5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
