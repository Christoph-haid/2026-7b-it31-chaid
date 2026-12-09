import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { migrate } from 'drizzle-orm/libsql/migrator'
import * as schema from './schema'

/**
 * Öffnet die SQLite-Datenbank über libSQL und führt ausstehende Drizzle-Migrationen aus.
 */
export async function openDb(url = `file:${process.env.DATABASE_PATH ?? './data/app.db'}`) {
  const db = drizzle(createClient({ url }), { schema })
  // Tabellen und Spalten anhand der SQL-Dateien in ./drizzle aktuell halten
  await migrate(db, { migrationsFolder: './drizzle' })
  return db
}
