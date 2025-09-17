'use client'

import * as React from 'react'
import { ChevronDownIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

type DatePickerProps = {
    date?: Date
    setDate: React.Dispatch<React.SetStateAction<Date | undefined>>
    label?: string
}

export function DatePicker({ date, setDate, label }: DatePickerProps) {
    const [open, setOpen] = React.useState(false)

    return (
        <div className='flex gap-2'>
            <div className='flex flex-col gap-3'>
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant='outline'
                            id='date-picker'
                            className={`bg-secondary ${
                                date ? 'text-secondary-foreground' : 'text-muted-foreground'
                            } w-32 justify-between font-normal`}>
                            {date?.toLocaleDateString() ?? label ?? 'Select date'}
                            <ChevronDownIcon />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className='w-auto overflow-hidden p-0' align='start'>
                        <Calendar
                            mode='single'
                            selected={date}
                            captionLayout='dropdown'
                            onSelect={(date) => {
                                setDate(date)
                                setOpen(false)
                            }}
                        />
                    </PopoverContent>
                </Popover>
            </div>
            <div className='flex flex-col gap-3'>
                <Input
                    type='time'
                    id='time-picker'
                    step='1'
                    defaultValue='00:00:00'
                    className='bg-secondary text-secondary-foreground appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none'
                />
            </div>
        </div>
    )
}
