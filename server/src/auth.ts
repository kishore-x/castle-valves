import type { Request, Response, NextFunction } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { query } from './db.js'
import { JWT_SECRET, WRITE_ROLES, type Role } from './config.js'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: Role
}

export async function login(email: string, password: string): Promise<{ token: string; user: AuthUser } | null> {
  const rows = await query<{ id: string; name: string; email: string; password_hash: string; role: Role }>(
    'SELECT id, name, email, password_hash, role FROM users WHERE email = $1',
    [email],
  )
  const row = rows[0]
  if (!row) return null
  const ok = await bcrypt.compare(password, row.password_hash)
  if (!ok) return null
  const user: AuthUser = { id: row.id, name: row.name, email: row.email, role: row.role }
  const token = jwt.sign(user, JWT_SECRET, { expiresIn: '12h' })
  return { token, user }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) {
    res.status(401).json({ error: 'missing token' })
    return
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET) as AuthUser
    ;(req as Request & { user: AuthUser }).user = payload
    next()
  } catch {
    res.status(401).json({ error: 'invalid token' })
  }
}

export function requireWrite(req: Request, res: Response, next: NextFunction): void {
  const user = (req as Request & { user?: AuthUser }).user
  if (!user || !WRITE_ROLES.includes(user.role)) {
    res.status(403).json({ error: 'insufficient role' })
    return
  }
  next()
}
