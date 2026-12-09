import { eq } from 'drizzle-orm'
import type { Item, ItemInput, ItemPatch } from '../shared/schemas'
import type { openDb } from './db'
import { items } from './db/schema'
import type { Store } from './store'

type Db = Awaited<ReturnType<typeof openDb>>

/**
 * Erstellt einen dauerhaften Store auf Basis von SQLite und Drizzle ORM.
 */
export async function createSqliteStore(db: Db, seed: Item[] = []): Promise<Store> {
  // Demodaten nur beim allerersten Start einfügen, wenn die Tabelle noch leer ist
  const existing = await db.select().from(items).limit(1)
  if (existing.length === 0 && seed.length > 0) {
    await db.insert(items).values(seed)
  }

  return {
    async list(): Promise<Item[]> {
      return db.select().from(items)
    },

    async create(input: ItemInput): Promise<Item> {
      const [created] = await db
        .insert(items)
        .values({
          title: input.title,
          category: input.category,
          note: input.note,
          ...(input.rating !== undefined ? { rating: input.rating } : {}),
          done: false,
          createdAt: new Date().toISOString(),
        })
        .returning()
      return created
    },

    async update(id: number, patch: ItemPatch): Promise<Item | undefined> {
      const updates: Partial<typeof items.$inferInsert> = {}
      if (patch.title !== undefined) updates.title = patch.title
      if (patch.category !== undefined) updates.category = patch.category
      if (patch.note !== undefined) updates.note = patch.note
      if (patch.rating !== undefined) updates.rating = patch.rating
      if (patch.done !== undefined) updates.done = patch.done

      if (Object.keys(updates).length === 0) {
        const [current] = await db.select().from(items).where(eq(items.id, id))
        return current
      }

      const [updated] = await db.update(items).set(updates).where(eq(items.id, id)).returning()
      return updated
    },

    async remove(id: number): Promise<boolean> {
      const deleted = await db.delete(items).where(eq(items.id, id)).returning()
      return deleted.length > 0
    },
  }
}
