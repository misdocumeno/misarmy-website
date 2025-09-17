import { build } from 'esbuild'
import { nodeExternalsPlugin } from 'esbuild-node-externals'

await build({
    entryPoints: ['server/index.ts'],
    bundle: true,
    format: 'esm',
    platform: 'node',
    target: 'node20',
    outdir: 'dist/server',
    plugins: [nodeExternalsPlugin()],
    sourcemap: false,
    logLevel: 'info',
})
