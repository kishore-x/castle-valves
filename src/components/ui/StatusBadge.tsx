import type { StatusTone } from '../../data'
import { classNames } from '../../lib/format'

// Shivam v2 pill: 4px radius, bordered, slate for "blue".
const toneMap: Record<string, string> = {
  green: 'bg-[#e9f7ef] text-[#14804a] border-[#c8ebd6]',
  orange: 'bg-[#fff8dc] text-[#946200] border-[#efdd9c]',
  red: 'bg-[#fdeeee] text-[#c42b2b] border-[#f2c9c9]',
  blue: 'bg-[#eef1f5] text-[#34465c] border-[#d9dfe7]',
  purple: 'bg-[#f1eefd] text-[#5b45c9] border-[#ddd6fb]',
  cyan: 'bg-[#e6f4f6] text-[#0e7490] border-[#bfe3e8]',
  grey: 'bg-[#eceff4] text-[#5a6578] border-[#dde2ea]',
}

export function toneForStatus(status: string): StatusTone {
  const s = status.toLowerCase()
  if (['not approved', 'rejected', 'lost', 'overdue', 'error', 'failed'].some((k) => s.includes(k))) return 'red'
  if (['approved', 'on track', 'converted', 'delivered', 'paid', 'done', 'received', 'active', 'closed', 'assigned', 'won', 'sent'].some((k) => s.includes(k))) return 'green'
  if (['pending', 'in progress', 'processing', 'draft', 'partial', 'open', 'new', 'contacted', 'quoted', 'in production', 'manual review', 'needs review', 'review'].some((k) => s.includes(k))) return 'orange'
  if (['quotation', 'proposal', 'qualified', 'dispatched', 'linked', 'negotiation', 'lead'].some((k) => s.includes(k))) return 'blue'
  if (['follow-up', 'followup'].some((k) => s.includes(k))) return 'cyan'
  return 'grey'
}

export default function StatusBadge({ status, tone }: { status: string; tone?: StatusTone }) {
  const t = tone ?? toneForStatus(status)
  return <span className={classNames('chip', toneMap[t])}>{status}</span>
}
