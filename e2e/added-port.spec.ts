import { spawn, type ChildProcess } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { expect, test } from '@playwright/test'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import economy from '../src/content/economy.json' with { type: 'json' }
import type { Profile } from '../src/game/meta/types.ts'
import { campaignWins, dialog, LAST_LEVEL, LAST_PORT, LEVELS_PER_PORT, openWith, playerProfile, savedProfile, wins } from './shell-helpers.ts'

// BRIEF §15 point 3: a port added only as a new folder in src/content/ports and an entry at the end of campaign.json
// shows on the map, in the ship log, in the fleet, in the harbour and in the totals of the title screen, and a player
// who finished every port before keeps all rewards and has the new port open. The game runs from a copy of the
// project with that one change, on its own development server.

const ADDED = { id: 'testport', name: { en: 'Testport', cs: 'Testovací přístav' }, skin: 'testport-ferry', skinName: { en: 'Testport ferry', cs: 'Trajekt Testport' } }
const ROOT = resolve(import.meta.dirname, '..')

// Its own server next to the one of playwright.config.ts, so parallel runs with their own E2E_PORT stay apart.
const PORT = Number(process.env.E2E_PORT ?? '43401') + 20
const BASE_URL = `http://127.0.0.1:${PORT}`

let server: ChildProcess | null = null
let copy = ''

/** A copy of the project whose only change is the new port folder and its campaign entry. */
function projectWithAddedPort(): string {
  const dir = mkdtempSync(join(tmpdir(), 'dockside-added-port-'))
  for (const entry of ['index.html', 'vite.config.ts', 'package.json', 'src', 'public']) cpSync(join(ROOT, entry), join(dir, entry), { recursive: true })
  symlinkSync(join(ROOT, 'node_modules'), join(dir, 'node_modules'))
  const ports = join(dir, 'src/content/ports')
  const model = JSON.parse(readFileSync(join(ports, LAST_PORT, 'port.json'), 'utf8')) as Record<string, unknown> & { ferrySkin: object }
  // The folder of the last port with its pictures and levels, as a new port of the same band would bring them.
  cpSync(join(ports, LAST_PORT), join(ports, ADDED.id), { recursive: true })
  const port = {
    ...model,
    id: ADDED.id,
    name: ADDED.name,
    ferrySkin: { ...model.ferrySkin, id: ADDED.skin, name: ADDED.skinName },
    mapPos: { portrait: { x: 50, y: 4 }, landscape: { x: 4, y: 50 } },
  }
  writeFileSync(join(ports, ADDED.id, 'port.json'), `${JSON.stringify(port, null, 2)}\n`)
  writeFileSync(join(dir, 'src/content/campaign.json'), `${JSON.stringify([...campaign, ADDED.id], null, 2)}\n`)
  return dir
}

async function waitForServer(url: string) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const ready = await fetch(url).then(
      (response) => response.ok,
      () => false,
    )
    if (ready) return
    await new Promise((done) => setTimeout(done, 200))
  }
  throw new Error(`The development server at ${url} did not start`)
}

test.describe.configure({ mode: 'serial' })

test.beforeAll(async () => {
  copy = projectWithAddedPort()
  server = spawn(process.execPath, [join(ROOT, 'node_modules/vite/bin/vite.js'), '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    cwd: copy,
    stdio: 'ignore',
  })
  await waitForServer(BASE_URL)
})

test.afterAll(() => {
  server?.kill()
  if (copy) rmSync(copy, { recursive: true, force: true })
})

test.use({ baseURL: BASE_URL })

/** A player who won every level of the 24 ports with 3 stars and bought what there is to buy. */
function finishedCampaign(): Profile {
  const vehicles = economy.vehicles.map(({ id }) => ({ id, enabled: true }))
  return playerProfile(0, {
    levels: campaignWins(LAST_LEVEL + 1, 3),
    coins: 4321,
    boosters: { undo: 4, shuffle: 5, space: 6 },
    stamps: [...campaign],
    goldStamps: campaign.slice(0, 3),
    skins: ['default', 'captain'],
    upgrades: Object.fromEntries(campaign.map((portId) => [portId, 6])),
    vehicles,
    claimed: ['level:rovinj:1', 'chest:stars:1', 'skin:captain'],
  })
}

const REWARD_FIELDS = ['levels', 'coins', 'boosters', 'stamps', 'goldStamps', 'skins', 'goldSkins', 'upgrades', 'vehicles', 'claimed', 'equippedSkin'] as const

test('a finished campaign keeps every reward and has the added port open on the map', async ({ page }) => {
  const profile = finishedCampaign()
  const errors = await openWith(page, profile)
  const ports = campaign.length + 1
  const home = page.locator('main.home')
  await expect(home).toContainText(`${LAST_LEVEL}/${ports * LEVELS_PER_PORT} levels`)
  await expect(home).toContainText(`${LAST_LEVEL * 3}/${ports * LEVELS_PER_PORT * 3} stars`)

  const saved = await savedProfile(page)
  for (const field of REWARD_FIELDS) expect(saved[field], field).toEqual(profile[field])

  await home.getByRole('button', { name: 'Levels' }).click()
  const map = dialog(page, 'map')
  await expect(map.locator('.map-point')).toHaveCount(ports)
  const added = map.locator(`.map-point[data-port="${ADDED.id}"]`)
  await expect(added).toBeEnabled()
  await expect(added).toHaveAttribute('aria-label', new RegExp(ADDED.name.en))
  await added.click()
  const levels = dialog(page, 'levels')
  await expect(levels.locator('.level-button')).toHaveCount(LEVELS_PER_PORT)
  await expect(levels.locator('.level-button[data-next]')).toHaveAttribute('data-level', '1')
  expect(errors).toEqual([])
})

test('the added port is in the harbour, the stamps and the fleet', async ({ page }) => {
  await openWith(page, finishedCampaign())
  const home = page.locator('main.home')
  await home.getByRole('button', { name: 'Harbour' }).click()
  const harbour = dialog(page, 'harbour')
  await expect(harbour.locator('.harbour-port')).toHaveText(ADDED.name.en)
  await expect(harbour.locator('.upgrade-name')).toHaveCount(6)
  await harbour.locator('.window-close').click()

  await home.getByRole('button', { name: 'Ship log' }).click()
  const logbook = dialog(page, 'logbook')
  await expect(logbook.locator('.tab-panel')).toContainText(ADDED.name.en)
  await logbook.getByRole('tab', { name: 'Fleet' }).click()
  await expect(logbook.locator('.tab-panel')).toContainText(ADDED.skinName.en)
})

test('a player in the middle of the campaign sees the added port locked at the end of the route', async ({ page }) => {
  await openWith(page, playerProfile(0, { levels: wins(campaign[0], 1, 5) }))
  await page.locator('main.home').getByRole('button', { name: 'Levels' }).click()
  await expect(dialog(page, 'map').locator(`.map-point[data-port="${ADDED.id}"]`)).toBeDisabled()
})

test('Continue after the finished campaign starts the first level of the added port', async ({ page }) => {
  await openWith(page, finishedCampaign())
  await page.locator('main.home .home-main').click()
  await expect(page.locator('section.game')).toBeVisible()
  await expect(page.locator('.topbar')).toContainText(String(LAST_LEVEL + 1))
})
