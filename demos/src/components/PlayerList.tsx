import type { Demo } from '@/hooks/useDemos'
import { ExternalLink } from 'lucide-react'

export default function PlayerList({ demo }: { demo: Demo }) {
    return (
        <ul className='space-y-2'>
            {demo.players.map((player) => (
                <li key={`${player.steamId}-${player.name}`} className='text-sm flex items-center gap-2'>
                    <a
                        href={`https://steamcommunity.com/profiles/${steamId32To64(player.steamId)}`}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='font-semibold text-primary-foreground hover:text-blue-300 hover:underline text-xs break-all flex gap-1 items-center'>
                        {player.name}
                        <ExternalLink className='w-3 h-3' />
                    </a>
                </li>
            ))}
        </ul>
    )
}

const steamId32To64 = (id32: number) => {
    const OFFSET = BigInt('76561197960265728')
    return (BigInt(id32) + OFFSET).toString()
}
