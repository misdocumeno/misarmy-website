import type { Config } from 'drizzle-kit'

export default {
    schema: './server/db.ts',
    out: './drizzle',
    dialect: 'postgresql',
    dbCredentials: {
        user: process.env.DB_USER!,
        password: process.env.DB_PASS!,
        database: process.env.DB_NAME!,
        host: process.env.DB_HOST!,
        port: 5432,
        ssl: false,
    },
} satisfies Config
