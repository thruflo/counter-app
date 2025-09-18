import type { PoolClient, QueryResult } from 'pg'
import { Pool } from 'pg'

import { env } from './env.js'

export const pool = new Pool({ connectionString: env.DATABASE_URL })

export async function withTxid<T>(
  work: (client: PoolClient) => Promise<T>
): Promise<{ txid: number; result: T }> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const { rows }: QueryResult<{ txid: string }> = await client.query(
      "SELECT pg_current_xact_id()::text AS txid"
    )
    const txidString = rows[0]?.txid
    if (!txidString) {
      throw new Error('Failed to read txid from Postgres')
    }
    const txid = Number.parseInt(txidString, 10)
    if (!Number.isInteger(txid)) {
      throw new Error(`Invalid txid value received: ${txidString}`)
    }

    const result = await work(client)
    await client.query('COMMIT')

    return { txid, result }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
