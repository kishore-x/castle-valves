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
