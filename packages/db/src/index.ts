import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

export * from './schema'
export { sql, eq, and, or, desc, asc, gte, lte, lt, gt, count, inArray, isNull, isNotNull } from 'drizzle-orm'

let _db: ReturnType<typeof drizzle> | null = null

export function getDb() {
  if (!_db) {
    const url = process.env['DATABASE_URL']
    if (!url) throw new Error('DATABASE_URL is not set')
    const client = postgres(url, { max: 10 })
    _db = drizzle(client, { schema })
  }
  return _db
}

export { schema }
