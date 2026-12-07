// Test profiles and navigation helpers of the shell tests. A profile is written to localStorage before the page
// starts, so states that need progress (tasks, chests, login, the end of a port) are reachable without playing every
// level. Numbers come from the content files, so the tests keep working when the campaign or economy changes.

import { expect, type Page } from '@playwright/test'
import bands from '../src/content/bands.json' with { type: 'json' }
import campaign from '../src/content/campaign.json' with { type: 'json' }
import economy from '../src/content/economy.json' with { type: 'json' }
import type { Level } from '../src/content/types.ts'
import type { AudioState } from '../src/game/feedback/index.ts'
import { PROFILE_KEY, type Profile } from '../src/game/meta/types.ts'
import type { LocalDiagnostics } from '../src/platform/local.ts'

export const LEVELS_PER_PORT = bands.rhythm.length
export const FIRST_PORT = campaign[0]
export const SECOND_PORT = campaign[1]
export const LAST_PORT = campaign[campaign.length - 1]
/** Campaign number of the last level, from the campaign and the rhythm. */
export const LAST_LEVEL = campaign.length * LEVELS_PER_PORT
/** Level 1 of the first port is won by these car IDs in this order (docs/game/PROTOTYPE.md: B, A, C, D, E, F). */
export const LEVEL_1_WIN = [1, 0, 2, 3, 4, 5]

/** A Monday noon in UTC: a fresh day and ISO week for the daily and weekly features. */
export const TEST_NOW = '2026-12-07T12:00:00Z'

export function newTestProfile(): Profile {
  return {
    version: 1,
    levels: {},
    coins: economy.newProfile.coins,
    boosters: { ...economy.newProfile.boosters },
    streak: 0,
    attempt: null,
    chests: [],
    claimed: [],
    upgrades: {},
    stamps: [],
    goldStamps: [],
    skins: ['default'],
    goldSkins: [],
    equippedSkin: { skin: 'default', gold: false },
    vehicles: economy.vehicles.filter((vehicle) => vehicle.stamps === 0).map(({ id }) => ({ id, enabled: true })),
    login: { claims: 0, lastDay: null },
    dailyTasks: { day: null, progress: [], paid: [], wonLevels: [], run: 0 },
    weekly: { weekStart: null, progress: 0, done: false },
    entitlements: [],
    settings: { language: null, sound: true, music: true, vibration: true },
    introsSeen: [],
    resultsSinceInterstitial: null,
  }
}

/** Levels `from`–`to` of a port won with `stars` each. */
export function wins(portId: string, from: number, to: number, stars: 1 | 2 | 3 = 1): Profile['levels'] {
  const levels: Profile['levels'] = {}
  for (let n = from; n <= to; n++) levels[`${portId}:${n}`] = { stars }
  return levels
}

/** Every campaign level before campaign level `next` won, port after port in campaign order. */
export function campaignWins(next: number, stars: 1 | 2 | 3 = 1): Profile['levels'] {
  const levels: Profile['levels'] = {}
  for (let number = 1; number < next; number++) {
    const portIndex = Math.ceil(number / LEVELS_PER_PORT) - 1
    levels[`${campaign[portIndex]}:${number - portIndex * LEVELS_PER_PORT}`] = { stars }
  }
  return levels
}

/**
 * A returning player: levels 1–`won` of the first port won, every meta intro seen and today's login reward taken,
 * so the home screen opens without windows. `changes` overrides any field.
 */
export function playerProfile(won: number, changes: Partial<Profile> = {}): Profile {
  return {
    ...newTestProfile(),
    levels: wins(FIRST_PORT, 1, won),
    introsSeen: ['streak', 'chest', 'upgrade', 'dailyTasks', 'login'],
    login: { claims: 1, lastDay: Math.floor(Date.parse(TEST_NOW) / 86_400_000) },
    ...changes,
  }
}

/** Opens the game at `TEST_NOW` with the profile in storage (set once, so a reload keeps what the game saved). */
export async function openWith(page: Page, profile: Profile | null, search = `?now=${TEST_NOW}`) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  if (profile) {
    await page.addInitScript(
      ([key, value]) => {
        if (!sessionStorage.getItem('test-profile-set')) {
          localStorage.setItem(key, value)
          sessionStorage.setItem('test-profile-set', '1')
        }
      },
      [PROFILE_KEY, JSON.stringify(profile)],
    )
  }
  await page.goto(`/${search}`)
  await expect(page.locator('main.home')).toBeVisible()
  return errors
}

export const dialog = (page: Page, name: string) => page.locator(`dialog.window[data-window="${name}"]`)
export const gameScreen = (page: Page) => page.locator('section.game')
export const idle = (page: Page) => expect(gameScreen(page)).toHaveAttribute('data-busy', 'false')

export async function savedProfile(page: Page): Promise<Profile> {
  return JSON.parse((await page.evaluate((key) => localStorage.getItem(key), PROFILE_KEY)) ?? 'null') as Profile
}

/** Starts a level through the map: Levels → port → level number. */
export async function openLevel(page: Page, portId: string, levelNumber: number) {
  await page.locator('main.home').getByRole('button', { name: /^(Levels|Úrovně)$/ }).click()
  await dialog(page, 'map').locator(`.map-point[data-port="${portId}"]`).click()
  await dialog(page, 'levels').locator(`.level-button[data-level="${levelNumber}"]`).click()
  await expect(gameScreen(page)).toBeVisible()
}

/** Closes every "Good to know" window that a first win brings up. */
export async function dismissIntros(page: Page) {
  const intro = dialog(page, 'unlock')
  while (await intro.isVisible()) {
    await intro.getByRole('button', { name: 'Continue' }).click()
  }
}

export async function winLevel1(page: Page) {
  for (const carId of LEVEL_1_WIN) {
    await idle(page)
    await page.locator(`.board .car[data-car="${carId}"]`).click()
  }
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'won')
}

/**
 * A small level of the first port that can be lost: the queue fills with cars whose ferries are not at the berths.
 * Exits 1, 2, 5, 6, 3 lose by a full queue; 0, 4, 1, 2, 5, 6, 3, 7 win.
 */
export const LOSABLE_LEVEL: Level = {
  grid: [4, 2],
  cars: [
    [0, 0, 'N', 'R', 1],
    [1, 0, 'N', 'G', 1],
    [2, 0, 'N', 'G', 1],
    [3, 0, 'N', 'O', 1],
    [0, 1, 'S', 'B', 1],
    [1, 1, 'S', 'Y', 1],
    [2, 1, 'S', 'Y', 1],
    [3, 1, 'S', 'O', 1],
  ],
  berths: [
    [['R', 1], ['G', 2], ['O', 1]],
    [['B', 1], ['Y', 2], ['O', 1]],
  ],
}
export const LOSING_EXITS = [1, 2, 5, 6, 3]

/**
 * The level module of level `levelNumber` of the first port, as the game loads it. The game screen also reads the
 * `grid` of every level for its scale through a module with a `grid` query (render/campaignGrid.ts); that one is left
 * alone.
 */
export const levelModule = (levelNumber: number) => (url: URL) =>
  url.pathname.endsWith(`/src/content/ports/${FIRST_PORT}/levels/${String(levelNumber).padStart(2, '0')}.json`) && !url.searchParams.has('grid')

/** Serves `level` as level `levelNumber` of the first port (the level files are separate modules). */
export async function serveLevel(page: Page, levelNumber: number, level: Level) {
  await page.route(levelModule(levelNumber), (route) =>
    route.fulfill({ contentType: 'text/javascript', body: `export default ${JSON.stringify(level)}` }),
  )
}

interface Diagnostics {
  audio(): AudioState
  platform: LocalDiagnostics
}

/** The audio graph (src/game/feedback) as the game sees it, exposed by src/main.ts in the development server. */
export const audioState = (page: Page) =>
  page.evaluate(() => (window as unknown as { docksideDiagnostics: Diagnostics }).docksideDiagnostics.audio())

/** What the local adapter received: measurement events, ad signals and SDK calls. */
export const platformLog = (page: Page) =>
  page.evaluate(() => (window as unknown as { docksideDiagnostics: Diagnostics }).docksideDiagnostics.platform)
