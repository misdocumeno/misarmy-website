const STEAM_ID_REGEX = /^STEAM_[0-5]:([0-1]):(\d+)$/
const STEAM_ID3_REGEX = /^\[?U:1:(\d+)\]?$/
const STEAM_ID64_OFFSET = BigInt('76561197960265728')

export function toSteamID32(input: string): number | null {
    if (STEAM_ID_REGEX.test(input)) {
        const [, y, z] = input.match(STEAM_ID_REGEX)!
        return Number(z) * 2 + Number(y)
    }

    if (STEAM_ID3_REGEX.test(input)) {
        return Number(input.match(STEAM_ID3_REGEX)![1])
    }

    if (/^\d{17}$/.test(input)) {
        try {
            const steam64 = BigInt(input)
            return Number(steam64 - STEAM_ID64_OFFSET)
        } catch {
            return null
        }
    }

    if (/^\d+$/.test(input)) {
        return parseInt(input, 10)
    }

    return null
}
