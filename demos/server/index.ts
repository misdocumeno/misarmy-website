import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import express, { NextFunction, Request, Response } from 'express'
import validate from 'express-zod-safe'
import { z } from 'zod'
import { db, demoMeta, demoPlayer } from './db'
import { and, desc, eq, gte, ilike, inArray, lte, sql, SQLWrapper } from 'drizzle-orm'
import { toSteamID32 } from './steam'

const app = express()

app.set('trust proxy', true)

function tokenAuthMiddleware(req: Request, res: Response, next: NextFunction) {
    if (req.headers['x-api-token'] === process.env.API_TOKEN) {
        return void next()
    }
    res.status(403).send({ error: 'Forbidden' })
}

const DemoNameSchema = z
    .string()
    .regex(/^[a-zA-Z0-9._-]+$/)
    .refine((s) => !s.includes('..') && s.endsWith('.dem'))

const DemoMetaSchema = {
    players: z.array(z.object({ steamId: z.number().int().positive(), name: z.string().min(1).max(256) })),
    file: DemoNameSchema,
    cfg: z.string().min(1).max(1024),
    start: z.number().int().positive(),
    end: z.number().int().positive(),
    server: z.string().min(1).max(1024),
}

app.post(
    '/demos/api/demos/meta',
    tokenAuthMiddleware,
    express.json(),
    validate({ body: DemoMetaSchema }),
    async (req, res) => {
        const { file, cfg, players, start, end, server } = req.body
        const map = file.split('.')[1]
        const inserted = await db.insert(demoMeta).values({ file, cfg, start, end, map, server }).returning()
        const demoId = inserted[0].id
        await db.insert(demoPlayer).values(players.map((p) => ({ demoId, steamId: p.steamId, name: p.name })))
        res.status(200).send({ success: true })
    },
)

interface RequestWithRawBody extends Request {
    body: Buffer
}

app.put(
    '/demos/api/demos/:filename',
    tokenAuthMiddleware,
    validate({ params: { filename: DemoNameSchema } }),
    express.raw({ type: 'application/octet-stream', limit: '1000mb' }),
    async (req: RequestWithRawBody, res) => {
        const file = path.join('/app/demos', req.params.filename)
        console.log(`Writing file ${req.params.filename}`)

        if (!req.body || req.body.length === 0) {
            console.error(`No data received for file ${req.params.filename}`)
            return void res.status(400).send({ error: 'No data received' })
        }

        try {
            await fs.promises.mkdir(path.dirname(file), { recursive: true })
            await fs.promises.writeFile(file, req.body)
            res.status(200).send({ success: true })
        } catch (err) {
            res.status(500).send({ success: false, error: err.message })
            console.log(`Error writing file ${req.params.filename}`)
            console.error(err)
        }
    },
)

const DemoQuerySchema = {
    page: z.coerce.number().int().positive(),
    limit: z.coerce.number().int().positive(),
    cfg: z.string().optional(),
    map: z.string().optional(),
    after: z.coerce.number().int().positive().optional(),
    before: z.coerce.number().int().positive().optional(),
    steamIds: z.union([z.array(z.string()), z.string().transform((n) => [n])]).optional(),
    names: z.union([z.array(z.string()), z.string().transform((s) => [s])]).optional(),
    server: z.string().optional(),
}

app.get('/demos/api/demos', validate({ query: DemoQuerySchema }), async (req, res) => {
    const { page, limit, cfg, after, before, map, steamIds, names, server } = req.query

    const offset = (page - 1) * limit
    const steamId32 = [...new Set(steamIds?.map((id) => toSteamID32(id)).filter((id) => id !== null))]

    const filters: SQLWrapper[] = []

    if (after) filters.push(gte(demoMeta.start, after))
    if (before) filters.push(lte(demoMeta.end, before))
    if (cfg) filters.push(ilike(demoMeta.cfg, `%${cfg}%`))
    if (map) filters.push(ilike(demoMeta.map, `%${map}%`))
    if (server) filters.push(eq(demoMeta.server, server))

    if (steamId32.length) {
        // get the id of all the demos that have all the steamIds
        const result = await db
            .select({ demoId: demoPlayer.demoId })
            .from(demoPlayer)
            .where(inArray(demoPlayer.steamId, steamId32))
            .groupBy(demoPlayer.demoId)
            .having(sql`COUNT(DISTINCT ${demoPlayer.steamId}) = ${steamId32.length}`)

        const steamIdFilter = result.map((r) => r.demoId)

        if (steamIdFilter.length === 0) {
            return void res.json([])
        }

        // only demos with these ids are valid in consecutive queries
        filters.push(inArray(demoMeta.id, steamIdFilter))
    }

    if (names?.length) {
        // get the id of all the demos that have a player
        // with a similar name (fuzzy). we do this for each name
        const demosWithName = await Promise.all(
            names.map((name) =>
                db
                    .select({ demoId: demoPlayer.demoId })
                    .from(demoPlayer)
                    .where(ilike(demoPlayer.name, `%${name}%`))
                    .groupBy(demoPlayer.demoId),
            ),
        )

        const sets = demosWithName.map((r) => new Set(r.map((r) => r.demoId)))
        const nameFilter = [...sets.reduce((a, b) => new Set([...a].filter((x) => b.has(x))))]
        if (nameFilter.length === 0) return void res.json([])
        filters.push(inArray(demoMeta.id, nameFilter))
    }

    const demos = await db
        .selectDistinctOn([demoMeta.id], {
            id: demoMeta.id,
            file: demoMeta.file,
            cfg: demoMeta.cfg,
            map: demoMeta.map,
            start: demoMeta.start,
            end: demoMeta.end,
            server: demoMeta.server,
        })
        .from(demoMeta)
        .leftJoin(demoPlayer, eq(demoMeta.id, demoPlayer.demoId))
        .where(and(...filters))
        .orderBy(desc(demoMeta.id))
        .limit(limit)
        .offset(offset)

    if (demos.length === 0) return void res.json([])

    const players = await db
        .select({
            demoId: demoPlayer.demoId,
            steamId: demoPlayer.steamId,
            name: demoPlayer.name,
        })
        .from(demoPlayer)
        .where(
            inArray(
                demoPlayer.demoId,
                demos.map((d) => d.id),
            ),
        )

    const playersByDemo = new Map<number, { steamId: number; name: string }[]>()

    players.forEach((player) => {
        if (!playersByDemo.has(player.demoId)) {
            playersByDemo.set(player.demoId, [])
        }
        playersByDemo.get(player.demoId)!.push({
            steamId: player.steamId,
            name: player.name,
        })
    })

    res.send(
        demos.map((demo) => ({
            ...demo,
            players: playersByDemo.get(demo.id) ?? [],
        })),
    )
})

app.use('/demos/api/demos', express.static('/app/demos', { fallthrough: false }))

app.all('/demos/api', (_, res) => void res.status(404).send({ error: 'Not found' }))
app.all('/demos/api/*splat', (_, res) => void res.status(404).send({ error: 'Not found' }))

if (process.env.NODE_ENV === 'production') {
    const frontend = path.join(import.meta.dirname, '..', 'client')
    app.use('/demos', express.static(frontend))
    app.get('/demos/*splat', (_, res) => res.sendFile(path.join(frontend, 'index.html')))
}

app.listen(3000, (err) => {
    if (err) throw err
    console.log('Listening on port 3000')
})
