// `node e2e/measure.ts`: size of the build and cold start time as BRIEF §14 asks, and the portal builds' adapters.
// It builds the GitHub Pages build into dist/, serves it with `vite preview` on E2E_PORT + 30 and opens it in Chromium
// with 10 Mb/s, 150 ms round trip, 4× slower CPU and an empty cache. Music (.mp3) and pictures (.webp) load lazily,
// so they do not count into the start. Results are printed as a Markdown table (docs/plan/API.md "Integrace (WP08)").

import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { chromium } from '@playwright/test'

const ROOT = resolve(import.meta.dirname, '..')
const VITE = join(ROOT, 'node_modules/vite/bin/vite.js')
const PORT = Number(process.env.E2E_PORT ?? '43401') + 30
const BASE = '/dockside-jam/'
const RUNS = 3
const LIMITS = { startKb: 750, buildMb: 3, startSeconds: 3 }
const LAZY = /\.(mp3|webp)$/
const SDK_URLS = { poki: 'game-cdn.poki.com', crazygames: 'sdk.crazygames.com' } as const

function build(outDir: string, platform?: keyof typeof SDK_URLS) {
  const result = spawnSync(process.execPath, [VITE, 'build', '--outDir', outDir, '--emptyOutDir'], {
    cwd: ROOT,
    env: { ...process.env, ...(platform ? { VITE_PLATFORM: platform } : {}) },
    encoding: 'utf8',
  })
  if (result.status !== 0) throw new Error(`vite build failed:\n${result.stderr}`)
}

function files(dir: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .map((path) => join(dir, path))
    .filter((path) => statSync(path).isFile())
}

const gzipped = (path: string) => gzipSync(readFileSync(path)).length

/** Bytes of the build without music and pictures, raw and gzip-compressed. */
function buildSize(dir: string) {
  const eager = files(dir).filter((path) => !LAZY.test(path))
  return { raw: eager.reduce((sum, path) => sum + statSync(path).size, 0), gzip: eager.reduce((sum, path) => sum + gzipped(path), 0) }
}

async function waitForServer(url: string) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await fetch(url).then((response) => response.ok, () => false)) return
    await new Promise((done) => setTimeout(done, 200))
  }
  throw new Error(`vite preview did not start at ${url}`)
}

/** One cold start: milliseconds from navigation until the main button can be pressed, and the files loaded by then. */
async function coldStart(url: string) {
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (10 * 1024 * 1024) / 8,
    uploadThroughput: (10 * 1024 * 1024) / 8,
  })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  const loaded: string[] = []
  page.on('requestfinished', (request) => loaded.push(new URL(request.url()).pathname))
  const started = Date.now()
  await page.goto(url, { waitUntil: 'commit' })
  await page.locator('main.home .home-main').waitFor({ state: 'visible' })
  await page.waitForFunction(() => {
    const button = document.querySelector<HTMLButtonElement>('main.home .home-main')
    return !!button && !button.disabled && !button.closest('[inert]')
  })
  const milliseconds = Date.now() - started
  const startFiles = [...new Set(loaded)].filter((path) => path.startsWith(BASE) && !LAZY.test(path))
  await browser.close()
  return { milliseconds, startFiles }
}

const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} kB`
const verdict = (ok: boolean) => (ok ? 'yes' : 'NO')

build(join(ROOT, 'dist'))
const size = buildSize(join(ROOT, 'dist'))

const preview = spawn(process.execPath, [VITE, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { cwd: ROOT, stdio: 'ignore' })
const url = `http://127.0.0.1:${PORT}${BASE}`
let runs: Awaited<ReturnType<typeof coldStart>>[] = []
try {
  await waitForServer(url)
  for (let run = 0; run < RUNS; run++) runs.push(await coldStart(url))
} finally {
  preview.kill()
}
runs = runs.sort((a, b) => a.milliseconds - b.milliseconds)
const median = runs[Math.floor(RUNS / 2)]
const startBytes = median.startFiles.reduce((sum, path) => {
  const file = path === BASE ? 'index.html' : path.slice(BASE.length)
  return sum + gzipped(join(ROOT, 'dist', file))
}, 0)

const portals = (Object.keys(SDK_URLS) as (keyof typeof SDK_URLS)[]).map((platform) => {
  const dir = mkdtempSync(join(tmpdir(), `dockside-${platform}-`))
  build(dir, platform)
  const code = files(dir)
    .filter((path) => path.endsWith('.js'))
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n')
  const own = code.includes(SDK_URLS[platform])
  const others = (Object.keys(SDK_URLS) as (keyof typeof SDK_URLS)[]).filter((other) => other !== platform && code.includes(SDK_URLS[other]))
  const local = code.includes('ad-overlay')
  rmSync(dir, { recursive: true, force: true })
  return { platform, own, others, local }
})

const lines = [
  '| Měření (BRIEF §14) | Výsledek | Limit | Splněno |',
  '|---|---|---|---|',
  `| Úvod stažený do aktivního hlavního tlačítka, gzip, bez hudby a obrázků | ${kb(startBytes)} (${median.startFiles.length} souborů) | ${LIMITS.startKb} kB | ${verdict(startBytes <= LIMITS.startKb * 1024)} |`,
  `| Build bez hudby a obrázků | ${kb(size.raw)} (gzip ${kb(size.gzip)}) | ${LIMITS.buildMb} MB | ${verdict(size.raw <= LIMITS.buildMb * 1024 * 1024)} |`,
  `| Studený start do aktivního hlavního tlačítka (medián z ${RUNS}, 10 Mb/s, RTT 150 ms, CPU 4×) | ${(median.milliseconds / 1000).toFixed(2)} s (běhy ${runs.map((run) => (run.milliseconds / 1000).toFixed(2)).join(' / ')} s) | ${LIMITS.startSeconds} s | ${verdict(median.milliseconds <= LIMITS.startSeconds * 1000)} |`,
  ...portals.map(
    ({ platform, own, others, local }) =>
      `| Build ${platform}: jen vlastní adaptér | vlastní SDK ${own ? 'ano' : 'ne'}, cizí SDK ${others.length > 0 ? others.join(', ') : 'žádné'}, lokální adaptér ${local ? 'ano' : 'ne'} | jen vlastní | ${verdict(own && others.length === 0 && !local)} |`,
  ),
]
process.stdout.write(`${lines.join('\n')}\n`)
if (lines.some((line) => line.endsWith('| NO |'))) process.exitCode = 1
