import { Controller, useForm } from 'react-hook-form'
import { InputTags } from '@/components/ui/input-tags'
import { Input } from '@/components/ui/input'
import { DatePicker } from './ui/date-picker'
import { cn } from '@/lib/utils'
import { Button } from './ui/button'
import type { FilterValues } from '@/hooks/useDemos'

type FiltersProps = {
    className?: string
    onSubmit: (values: FilterValues) => void
}

export default function Filters({ className, onSubmit }: FiltersProps) {
    const { control, handleSubmit } = useForm<FilterValues>({
        defaultValues: {
            map: '',
            cfg: '',
            server: '',
            steamIds: [],
            names: [],
            before: undefined,
            after: undefined,
        },
    })

    return (
        <form onSubmit={handleSubmit(onSubmit)} className={cn('flex flex-col gap-4', className)}>
            <div className='flex gap-4'>
                <Controller
                    name='map'
                    control={control}
                    render={({ field }) => (
                        <Input
                            placeholder='Game map'
                            className='bg-secondary text-secondary-foreground'
                            spellCheck={false}
                            {...field}
                        />
                    )}
                />
                <Controller
                    name='cfg'
                    control={control}
                    render={({ field }) => (
                        <Input
                            placeholder='Config'
                            className='bg-secondary text-secondary-foreground'
                            spellCheck={false}
                            {...field}
                        />
                    )}
                />
                <Controller
                    name='server'
                    control={control}
                    render={({ field }) => (
                        <Input
                            placeholder='Server'
                            className='bg-secondary text-secondary-foreground'
                            spellCheck={false}
                            {...field}
                        />
                    )}
                />
                <Controller
                    name='after'
                    control={control}
                    render={({ field }) => <DatePicker date={field.value} setDate={field.onChange} label='After' />}
                />
                <Controller
                    name='before'
                    control={control}
                    render={({ field }) => <DatePicker date={field.value} setDate={field.onChange} label='Before' />}
                />
            </div>
            <Controller
                name='steamIds'
                control={control}
                render={({ field }) => (
                    <InputTags
                        placeholder='SteamIDs'
                        className='bg-secondary text-secondary-foreground'
                        spellCheck={false}
                        separator={/[\s,]+/}
                        value={field.value ?? []}
                        onChange={(arr) => field.onChange(arr)}
                    />
                )}
            />
            <Controller
                name='names'
                control={control}
                render={({ field }) => (
                    <InputTags
                        placeholder='Player names'
                        className='bg-secondary text-secondary-foreground'
                        spellCheck={false}
                        separator=','
                        value={field.value ?? []}
                        onChange={field.onChange}
                    />
                )}
            />
            <div className='flex justify-end'>
                <Button type='submit' variant='secondary' size='lg' className='cursor-pointer'>
                    Filter search
                </Button>
            </div>
        </form>
    )
}
