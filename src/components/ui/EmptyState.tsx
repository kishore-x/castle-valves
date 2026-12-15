import { Inbox } from 'lucide-react'

export default function EmptyState({ title = 'No records found', hint }: { title?: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <div className="h-12 w-12 rounded-full bg-canvas flex items-center justify-center text-ink-soft mb-3">
        <Inbox size={22} />
      </div>
      <p className="text-sm font-semibold text-ink">{title}</p>
      {hint && <p className="text-xs text-ink-soft mt-1 max-w-xs">{hint}</p>}
    </div>
  )
}
