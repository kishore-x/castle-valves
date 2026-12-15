import express, { type Request, type Response } from 'express'
import cors from 'cors'
import { migrate } from './migrate.js'
import { runSeed } from './seed.js'
import { query } from './db.js'
import { login, requireAuth, requireWrite } from './auth.js'
import { aiAnswer } from './ai.js'
import { RESOURCES, PORT, CORS_ORIGINS, type Resource } from './config.js'

const app = express()
app.use(express.json({ limit: '1mb' }))
app.use(
  cors({
    origin: CORS_ORIGINS.includes('*') ? true : CORS_ORIGINS,
    credentials: true,
  }),
)

const RESOURCE_SET = new Set<string>(RESOURCES)
const isResource = (r: string): r is Resource => RESOURCE_SET.has(r)

// ---- health ----
app.get('/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }))
app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }))

// ---- auth ----
app.post('/api/auth/login', async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {}
  if (!email || !password) return res.status(400).json({ error: 'email and password required' })
  const result = await login(String(email), String(password))
  if (!result) return res.status(401).json({ error: 'invalid credentials' })
  res.json(result)
})

app.get('/api/auth/me', requireAuth, (req: Request, res: Response) => {
  res.json((req as any).user)
})

// ---- dashboard / reference datasets (read-only) ----
app.get('/api/dashboard', requireAuth, async (_req, res) => {
  const rows = await query<{ key: string; data: unknown }>('SELECT key, data FROM app_datasets')
  const out: Record<string, unknown> = {}
  for (const r of rows) out[r.key] = r.data
  res.json(out)
})

app.get('/api/dashboard/:key', requireAuth, async (req, res) => {
  const rows = await query<{ data: unknown }>('SELECT data FROM app_datasets WHERE key = $1', [req.params.key])
  if (!rows[0]) return res.status(404).json({ error: 'not found' })
  res.json(rows[0].data)
})

// ---- AI assistant ----
app.post('/api/ai/ask', requireAuth, (req: Request, res: Response) => {
  const q = String(req.body?.q ?? req.body?.question ?? '')
  if (!q) return res.status(400).json({ error: 'q required' })
  res.json({ answer: aiAnswer(q) })
})

// ---- generic CRUD for every resource ----
// GET list (with simple equality filters on any ?field=value), GET :id, POST, PUT :id, DELETE :id
app.get('/api/:resource', requireAuth, async (req, res) => {
  const name = req.params.resource
  if (!isResource(name)) return res.status(404).json({ error: 'unknown resource' })
  const filters = Object.entries(req.query).filter(([k]) => k !== 'q' && k !== 'limit' && k !== 'offset')
  const where: string[] = []
  const params: any[] = []
  for (const [k, v] of filters) {
    params.push(String(v))
    where.push(`data->>'${k.replace(/[^a-zA-Z0-9_]/g, '')}' = $${params.length}`)
  }
  const sql = `SELECT data FROM "${name}"${where.length ? ' WHERE ' + where.join(' AND ') : ''} ORDER BY id`
  const rows = await query<{ data: unknown }>(sql, params)
  res.json(rows.map((r) => r.data))
})

app.get('/api/:resource/:id', requireAuth, async (req, res) => {
  const name = req.params.resource
  if (!isResource(name)) return res.status(404).json({ error: 'unknown resource' })
  const rows = await query<{ data: unknown }>(`SELECT data FROM "${name}" WHERE id = $1`, [req.params.id])
  if (!rows[0]) return res.status(404).json({ error: 'not found' })
  res.json(rows[0].data)
})

app.post('/api/:resource', requireAuth, requireWrite, async (req, res) => {
  const name = req.params.resource
  if (!isResource(name)) return res.status(404).json({ error: 'unknown resource' })
  const body = req.body ?? {}
  const id = String(body.id ?? `${name.toUpperCase()}-${Date.now()}`)
  const record = { ...body, id }
  await query(
    `INSERT INTO "${name}" (id, data) VALUES ($1, $2)
     ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
    [id, record],
  )
  res.status(201).json(record)
})

app.put('/api/:resource/:id', requireAuth, requireWrite, async (req, res) => {
  const name = req.params.resource
  if (!isResource(name)) return res.status(404).json({ error: 'unknown resource' })
  const existing = await query<{ data: Record<string, unknown> }>(`SELECT data FROM "${name}" WHERE id = $1`, [req.params.id])
  if (!existing[0]) return res.status(404).json({ error: 'not found' })
  const merged = { ...existing[0].data, ...(req.body ?? {}), id: req.params.id }
  await query(`UPDATE "${name}" SET data = $2, updated_at = now() WHERE id = $1`, [req.params.id, merged])
  res.json(merged)
})

app.delete('/api/:resource/:id', requireAuth, requireWrite, async (req, res) => {
  const name = req.params.resource
  if (!isResource(name)) return res.status(404).json({ error: 'unknown resource' })
  const result = await query(`DELETE FROM "${name}" WHERE id = $1 RETURNING id`, [req.params.id])
  if (!result[0]) return res.status(404).json({ error: 'not found' })
  res.status(204).end()
})

async function start(): Promise<void> {
  await migrate()
  await runSeed()
  app.listen(PORT, () => console.log(`castle-valves API listening on :${PORT}`))
}

start().catch((e) => {
  console.error('fatal startup error', e)
  process.exit(1)
})
