import type { ReactNode } from 'react'
import { useCanWrite } from '../../auth'

// Renders its children only for roles the server lets write (WRITE_ROLES).
// Use it for controls that are not in a PageHeader's `actions`, which is gated
// already. The server still enforces permission; this only keeps the UI honest.
export default function WriteOnly({ children }: { children: ReactNode }) {
  return useCanWrite() ? <>{children}</> : null
}
