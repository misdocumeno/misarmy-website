'use client'

import * as React from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { XIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

type InputTagsProps = Omit<React.ComponentProps<'input'>, 'value' | 'onChange'> & {
    value: string[]
    onChange: React.Dispatch<React.SetStateAction<string[]>>
    separator?: string | RegExp
}

const InputTags = React.forwardRef<HTMLInputElement, InputTagsProps>(
    ({ className, value, onChange, separator = ',', ...props }, ref) => {
        const [pendingDataPoint, setPendingDataPoint] = React.useState('')

        React.useEffect(() => {
            if (
                typeof separator === 'string' ? pendingDataPoint.includes(separator) : pendingDataPoint.match(separator)
            ) {
                const newDataPoints = new Set([
                    ...value,
                    ...pendingDataPoint
                        .split(separator)
                        .map((chunk) => chunk.trim())
                        .filter(Boolean),
                ])
                onChange(Array.from(newDataPoints))
                setPendingDataPoint('')
            }
        }, [pendingDataPoint, onChange, value, separator])

        const addPendingDataPoint = () => {
            if (pendingDataPoint) {
                const newDataPoints = new Set([...value, pendingDataPoint])
                onChange(Array.from(newDataPoints))
                setPendingDataPoint('')
            }
        }

        return (
            <div
                className={cn(
                    'min-h-10 flex w-full flex-wrap gap-2 rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 has-[:focus-visible]:border-ring has-[:focus-visible]:ring-ring/50 has-[:focus-visible]:ring-[3px]',
                    className,
                )}>
                {value.map((item) => (
                    <Badge key={item} variant='secondary'>
                        {item}
                        <Button
                            variant='ghost'
                            size='icon'
                            className='ml-2 h-3 w-3'
                            onClick={() => {
                                onChange(value.filter((i) => i !== item))
                            }}>
                            <XIcon className='w-3' />
                        </Button>
                    </Badge>
                ))}
                <input
                    className='flex-1 bg-transparent outline-none placeholder:text-muted-foreground'
                    value={pendingDataPoint}
                    onChange={(e) => setPendingDataPoint(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ',') {
                            e.preventDefault()
                            addPendingDataPoint()
                        } else if (e.key === 'Backspace' && pendingDataPoint.length === 0 && value.length > 0) {
                            e.preventDefault()
                            onChange(value.slice(0, -1))
                        }
                    }}
                    {...props}
                    ref={ref}
                />
            </div>
        )
    },
)

InputTags.displayName = 'InputTags'

export { InputTags }
