import { classNames } from '../../lib/format'

export default function ProgressBar({
  value,
  tone = 'green',
  showLabel = false,
  height = 'h-1.5',
}: {
  value: number
  tone?: 'green' | 'blue' | 'orange' | 'red' | 'purple'
  showLabel?: boolean
  height?: string
}) {
  const colors: Record<string, string> = {
    green: 'bg-brand-green',
    blue: 'bg-brand-blue',
    orange: 'bg-brand-orange',
    red: 'bg-brand-red',
    purple: 'bg-brand-purple',
  }
  const v = Math.max(0, Math.min(100, value))
  const autoTone = v >= 90 ? 'green' : v >= 75 ? 'blue' : v >= 50 ? 'orange' : 'red'
  const c = colors[tone === 'green' && value ? autoTone : tone]
  return (
    <div className="flex items-center gap-2 w-full">
      <div className={classNames('flex-1 rounded-full bg-hair/70 overflow-hidden', height)}>
        <div className={classNames('rounded-full transition-all', height, c)} style={{ width: `${v}%` }} />
      </div>
      {showLabel && <span className="text-2xs font-semibold text-ink-soft w-9 text-right">{v}%</span>}
    </div>
  )
}
