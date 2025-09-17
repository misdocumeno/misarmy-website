import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

export default function Duration({ start, end }: { start: number; end: number }) {
    const startDate = new Date(start * 1000)
    const endDate = new Date(end * 1000)

    const fullDate = (d: Date) => d.toLocaleString()

    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <p className='cursor-default'>{formatDuration(end - start)}</p>
                </TooltipTrigger>
                <TooltipContent className='text-xs drop-shadow-lg'>
                    <p className='flex flex-col gap-1'>
                        <span>Start: {fullDate(startDate)}</span>
                        <span>End: {fullDate(endDate)}</span>
                    </p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    )
}

const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 60 / 60)
    const m = Math.floor(seconds / 60) % 60
    const s = seconds % 60
    return h === 0
        ? `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
        : `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}
