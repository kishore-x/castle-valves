import { ApiError } from '../api'

// Thrown before a write leaves the browser when the signed-in role has no write
// permission. The server enforces this for real (403 from requireWrite); this
// only saves a pointless round trip and gives a clearer message.
// Lives here rather than in src/data so it can be imported without pulling in
// the whole data module (src/data and src/data/sales import each other).
export class PermissionError extends Error {
  constructor(message = 'Your role does not allow changes. Ask an admin or sales manager.') {
    super(message)
    this.name = 'PermissionError'
  }
}

// Turns a failed write into something true. A denied role and an unreachable
// backend are different problems, and "check connection" was being shown for
// both.
export function writeErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof PermissionError) return err.message
  if (err instanceof ApiError) {
    if (err.status === 403) return 'Your role does not allow that change.'
    if (err.status === 401) return 'Your session has expired. Please sign in again.'
  }
  return fallback
}
