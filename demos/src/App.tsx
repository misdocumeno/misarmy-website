import { useState } from 'react'
import DemoList from './components/DemoList'
import Filters from './components/Filters'
import type { FilterValues } from './hooks/useDemos'

function App() {
    const [filters, setFilters] = useState<FilterValues>({
        map: '',
        cfg: '',
        server: '',
        steamIds: [],
        names: [],
        before: undefined,
        after: undefined,
    })

    return (
        <div className='bg-primary text-primary-foreground min-h-screen'>
            <div className='container max-w-6xl mx-auto px4 py-12'>
                <h1 className='text-primary-foreground font-bold text-3xl mb-8 text-center'>Mis Army Demos</h1>
                <Filters onSubmit={setFilters} />
                <DemoList filters={filters} />
            </div>
        </div>
    )
}

export default App
