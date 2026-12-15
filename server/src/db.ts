import pg from 'pg'

const connectionString =
  process.env.DATABASE_URL ?? 'postgres://castle:castle@localhost:5432/castle'

export const pool = new pg.Pool({ connectionString, max: 10 })

export async function query<T = any>(text: string, params: any[] = []): Promise<T[]> {
  const res = await pool.query(text, params)
  return res.rows as T[]
}

// Retry connect so the API can start before Postgres is ready (compose boot order).
export async function waitForDb(retries = 30, delayMs = 1000): Promise<void> {
  for (let i = 0; i < retries; i++) {
    try {
      await pool.query('SELECT 1')
      return
    } catch (err) {
      if (i === retries - 1) throw err
      await new Promise((r) => setTimeout(r, delayMs))
    }
  }
}
