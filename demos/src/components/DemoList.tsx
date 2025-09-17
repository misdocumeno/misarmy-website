import { DownloadIcon } from 'lucide-react'
import useDemos, { type FilterValues } from '../hooks/useDemos'
import Duration from './Duration'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from './ui/table'
import { useRef } from 'react'
import { useInfiniteScrollObserver } from '@/hooks/useInfiniteScrollObserver'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { Badge } from './ui/badge'
import PlayerList from './PlayerList'

type DemoListProps = {
    filters: FilterValues
}

export default function DemoList({ filters }: DemoListProps) {
    const { data, error, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useDemos(filters)
    const observerRef = useRef<HTMLDivElement | null>(null)

    useInfiniteScrollObserver(observerRef, { hasNextPage, isFetching: isFetchingNextPage, onLoadMore: fetchNextPage })

    if (isLoading) {
        return <div>Loading...</div>
    }

    if (error) {
        return (
            <div>
                <pre>
                    <code>Error: {error.message}</code>
                </pre>
            </div>
        )
    }

    return (
        <>
            <Table className='mt-8'>
                <TableCaption className='mt-4'>
                    {emptyFilters(filters) ? 'All demos' : 'Demos matching filters'}
                </TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead className='text-primary-foreground min-w-[15rem]'>File</TableHead>
                        <TableHead className='text-primary-foreground'>Map</TableHead>
                        <TableHead className='text-primary-foreground'>Config</TableHead>
                        <TableHead className='text-primary-foreground'>Server</TableHead>
                        <TableHead className='text-primary-foreground text-right'>Duration</TableHead>
                        <TableHead className='text-primary-foreground text-right'>Players</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data?.pages
                        .flatMap((page) => page.data)
                        .map((demo) => (
                            <TableRow key={demo.id}>
                                <TableCell className='font-semibold'>
                                    <div className='flex'>
                                        <a
                                            href={`/demos/api/demos/${demo.file}`}
                                            className='flex items-center gap-2'
                                            download>
                                            <DownloadIcon className='w-4 h-4' />
                                            {demo.file}
                                        </a>
                                    </div>
                                </TableCell>
                                <TableCell>{demo.map}</TableCell>
                                <TableCell>{demo.cfg}</TableCell>
                                <TableCell>{demo.server}</TableCell>
                                <TableCell className='text-right'>
                                    <Duration start={demo.start} end={demo.end} />
                                </TableCell>
                                <TableCell className='text-right'>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Badge className='cursor-pointer'>{demo.players.length} players</Badge>
                                        </PopoverTrigger>
                                        <PopoverContent align='end'>
                                            <PlayerList demo={demo} />
                                        </PopoverContent>
                                    </Popover>
                                </TableCell>
                            </TableRow>
                        ))}
                </TableBody>
            </Table>
            <div ref={observerRef} className='invisible' />
        </>
    )
}

const emptyFilters = (filters: FilterValues) => {
    return (
        !filters.map &&
        !filters.cfg &&
        !filters.steamIds?.length &&
        !filters.names?.length &&
        !filters.before &&
        !filters.after
    )
}
