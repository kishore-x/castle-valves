import type { ReactNode } from 'react'

export default function CardShell({
  title,
  icon,
  action,
  children,
  className = '',
  bodyClass = '',
}: {
  title: string
  icon?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
  bodyClass?: string
}) {
  return (
    <section className={`card flex flex-col ${className}`}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-hair">
        <h2 className="flex items-center gap-2 font-bold text-ink text-[15px]">
          {icon}
          {title}
        </h2>
        {action}
      </div>
      <div className={`p-4 flex-1 ${bodyClass}`}>{children}</div>
    </section>
  )
}
