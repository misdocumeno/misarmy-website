import { useInfiniteQuery } from '@tanstack/react-query'
import { ZodError } from 'zod'

const PAGE_SIZE = 10

export type FilterValues = {
    map?: string
    cfg?: string
    steamIds?: string[]
    names?: string[]
    before?: Date
    after?: Date
    server?: string
}

export type Demo = {
    id: number
    file: string
    cfg: string
    map: string
    start: number
    end: number
    server: string
    players: { steamId: number; name: string }[]
}

export default function useDemos(filters: FilterValues) {
    return useInfiniteQuery({
        queryKey: ['demos', filters],
        initialPageParam: 1,
        queryFn: async ({ pageParam }) => {
            const res = await fetch(getUrl(pageParam, filters))
            const demos: Demo[] | { errors: ZodError } = await res.json()

            if (!res.ok || 'errors' in demos) {
                console.error(JSON.stringify(demos, null, 2))
                throw new Error('Error getting demos')
            }

            return {
                data: demos,
                nextPage: demos.length === PAGE_SIZE ? pageParam + 1 : undefined,
            }
        },
        getNextPageParam: (lastPage) => lastPage.nextPage,
    })
}

const getUrl = (page: number, filters: FilterValues) => {
    const params = new URLSearchParams({
        page: page.toString(),
        limit: PAGE_SIZE.toString(),
        ...(filters.cfg ? { cfg: filters.cfg } : {}),
        ...(filters.map ? { map: filters.map } : {}),
        ...(filters.after ? { after: Math.floor(filters.after.getTime() / 1000).toString() } : {}),
        ...(filters.before ? { before: Math.floor(filters.before.getTime() / 1000).toString() } : {}),
        ...(filters.server ? { server: filters.server } : {}),
    })
    filters.steamIds?.forEach((p) => params.append('steamIds', p.toString()))
    filters.names?.forEach((p) => params.append('names', p.toString()))
    return `/demos/api/demos?${params}`
}
