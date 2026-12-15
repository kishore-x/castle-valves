export function formatCr(value: number): string {
  // value in crores
  return `₹${value.toFixed(2)} Cr`
}

export function formatINR(value: number): string {
  // value in rupees
  if (value >= 1_00_00_000) return `₹${(value / 1_00_00_000).toFixed(2)} Cr`
  if (value >= 1_00_000) return `₹${(value / 1_00_000).toFixed(2)} L`
  if (value >= 1_000) return `₹${(value / 1_000).toFixed(1)}K`
  return `₹${value.toLocaleString('en-IN')}`
}

export function formatNum(value: number): string {
  return value.toLocaleString('en-IN')
}

export function classNames(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

export function initials(name: string): string {
  return String(name || '?')
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

// Record values are stored the way the UI shows them ("₹1.20 Cr", "₹80.5 L"),
// so they must be parsed back to rupees before they can be summed.
export function parseValue(v: unknown): number {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0
  if (typeof v !== 'string') return 0
  const m = v.replace(/[,\s₹]/g, '').match(/^(-?\d*\.?\d+)(Cr|L|K)?$/i)
  if (!m) return 0
  const n = Number(m[1])
  if (!Number.isFinite(n)) return 0
  switch ((m[2] ?? '').toLowerCase()) {
    case 'cr': return n * 1e7
    case 'l': return n * 1e5
    case 'k': return n * 1e3
    default: return n
  }
}
