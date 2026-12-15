// Idempotent seed. Loads the exact records from the UI mock layer plus demo users.
import bcrypt from 'bcryptjs'
import { pool, waitForDb } from './db.js'
import { RESOURCES, SEED_PASSWORD, type Role } from './config.js'
import seed from './seed-data.json' with { type: 'json' }

type SeedShape = {
  resources: Record<string, any[]>
  datasets: Record<string, unknown>
}

const DEMO_USERS: { name: string; email: string; role: Role }[] = [
  { name: 'S. Kumar', email: 'admin@castlevalves.in', role: 'admin' },
  { name: 'Sales Manager', email: 'manager@castlevalves.in', role: 'sales_manager' },
  { name: 'Regional Manager', email: 'regional@castlevalves.in', role: 'regional_manager' },
  { name: 'Rahul Sharma', email: 'exec@castlevalves.in', role: 'sales_executive' },
  { name: 'Rohit Bansal', email: 'accounts@castlevalves.in', role: 'accounts' },
  { name: 'Priya Menon', email: 'ops@castlevalves.in', role: 'operations' },
]

export async function runSeed(): Promise<void> {
  await waitForDb()
  const { resources, datasets } = seed as SeedShape
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    for (const name of RESOURCES) {
      const rows = resources[name] ?? []
      for (const row of rows) {
        const id = String(row.id)
        await client.query(
          `INSERT INTO "${name}" (id, data) VALUES ($1, $2)
           ON CONFLICT (id) DO NOTHING`,
          [id, row],
        )
      }
    }

    for (const [key, value] of Object.entries(datasets)) {
      await client.query(
        `INSERT INTO app_datasets (key, data) VALUES ($1, $2)
         ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data`,
        [key, JSON.stringify(value)],
      )
    }

    const hash = await bcrypt.hash(SEED_PASSWORD, 10)
    for (const u of DEMO_USERS) {
      await client.query(
        `INSERT INTO users (id, name, email, password_hash, role) VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (email) DO NOTHING`,
        [u.email, u.name, u.email, hash, u.role],
      )
    }

    await client.query('COMMIT')
    console.log(`seed: ${RESOURCES.length} resources, ${Object.keys(datasets).length} datasets, ${DEMO_USERS.length} users`)
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runSeed()
    .then(() => process.exit(0))
    .catch((e) => {
      console.error(e)
      process.exit(1)
    })
}
