import { drizzle } from 'drizzle-orm/node-postgres'
import { pgTable, serial, varchar, integer, primaryKey } from 'drizzle-orm/pg-core'
import { Pool } from 'pg'

const pool = new Pool({
    user: process.env.DB_USER!,
    password: process.env.DB_PASS!,
    database: process.env.DB_NAME!,
    host: process.env.DB_HOST!,
    port: 5432,
})

export const db = drizzle(pool)

export const demoMeta = pgTable('demo_meta', {
    id: serial('id').primaryKey(),
    file: varchar('file', { length: 1024 }).notNull(),
    map: varchar('map', { length: 256 }).notNull(),
    cfg: varchar('cfg', { length: 1024 }).notNull(),
    start: integer('start').notNull(),
    end: integer('end').notNull(),
    server: varchar('server', { length: 1024 }).notNull(),
})

export const demoPlayer = pgTable(
    'demo_player',
    {
        demoId: integer('demo_id')
            .notNull()
            .references(() => demoMeta.id, { onDelete: 'cascade' }),
        steamId: integer('steam_id').notNull(),
        name: varchar('name', { length: 256 }).notNull(),
    },
    (table) => [primaryKey({ columns: [table.demoId, table.steamId, table.name] })],
)
