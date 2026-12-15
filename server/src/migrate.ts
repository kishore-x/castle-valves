// Idempotent schema creation. Safe to run on every boot.
import { pool, waitForDb } from './db.js'
import { RESOURCES } from './config.js'

export async function migrate(): Promise<void> {
  await waitForDb()
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    for (const name of RESOURCES) {
      await client.query(`
        CREATE TABLE IF NOT EXISTS "${name}" (
          id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `)
    }

    await client.query(`
      CREATE TABLE IF NOT EXISTS app_datasets (
        key TEXT PRIMARY KEY,
        data JSONB NOT NULL
      )
    `)

    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `)

    await client.query('COMMIT')
    console.log(`migrate: ${RESOURCES.length} resource tables + app_datasets + users ready`)
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

// Allow `node dist/migrate.js` as a standalone step.
if (import.meta.url === `file://${process.argv[1]}`) {
  migrate()
    .then(() => process.exit(0))
    .catch((e) => {
      console.error(e)
      process.exit(1)
    })
}
