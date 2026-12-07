import { expect, test, type Browser, type Page } from '@playwright/test'
import type { Profile } from '../src/game/meta/types.ts'
import {
  dialog,
  FIRST_PORT,
  gameScreen,
  idle,
  LOSABLE_LEVEL,
  LEVEL_1_WIN,
  LOSING_EXITS,
  openLevel,
  openWith,
  platformLog,
  playerProfile,
  savedProfile,
  serveLevel,
  TEST_NOW,
} from './shell-helpers.ts'

// Ads through the local adapter in test mode (BRIEF §12, §15 point 8): `?ads=test` shows a 1 s "Ad" overlay and
// `&adResult=` decides how a rewarded video ends. The adapter's log (src/platform/local.ts) shows what was asked for.

const NO_BOOSTERS = { undo: 0, shuffle: 0, space: 0 }
/** Results of the local test video that end as `completed`. */
const REWARDED = ['completed', 'duplicate']
const adSearch = (result = 'completed') => `?now=${TEST_NOW}&ads=test&adResult=${result}`
const overlay = (page: Page) => page.locator('.ad-overlay')
const ads = async (page: Page) => (await platformLog(page)).ads
const eventsNamed = async (page: Page, name: string) => (await platformLog(page)).events.filter((event) => event.name === name)
const queueSlots = (page: Page) => page.locator('.queue-slots .slot')

async function play(page: Page, carIds: readonly number[]) {
  for (const carId of carIds) {
    await idle(page)
    await page.locator(`.board .car[data-car="${carId}"]`).click()
  }
}

async function winLevel1(page: Page, carIds = LEVEL_1_WIN) {
  await play(page, carIds)
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'won')
}

/** Opens level `levelNumber` of the first port as the losable level and loses it. */
async function loseLevel(page: Page, profile: Profile, search: string, levelNumber = 2) {
  await serveLevel(page, levelNumber, LOSABLE_LEVEL)
  await openWith(page, profile, search)
  await openLevel(page, FIRST_PORT, levelNumber)
  await play(page, LOSING_EXITS)
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'lost')
  await expect(dialog(page, 'loss')).toBeVisible()
}

/** The interstitial: the overlay over a locked game, then gone. */
async function expectInterstitial(page: Page) {
  await expect(overlay(page)).toBeVisible()
  expect(await page.locator('#app').evaluate((app: HTMLElement) => app.inert)).toBe(true)
  await expect(overlay(page)).toHaveCount(0)
  await expect.poll(() => page.locator('#app').evaluate((app: HTMLElement) => app.inert)).toBe(false)
}

test('before the first win of level 3 leaving a result asks for no interstitial', async ({ page }) => {
  await openWith(page, playerProfile(2), adSearch())
  await openLevel(page, FIRST_PORT, 1)
  await winLevel1(page)
  await expect(dialog(page, 'win')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog(page, 'levels')).toBeVisible()
  expect(await ads(page)).toEqual([])
  expect(await eventsNamed(page, 'ad_request')).toEqual([])
})

test('after the first win of level 3 the interstitial comes on leaving a result, not during the attempt', async ({ page }) => {
  await openWith(page, playerProfile(3), adSearch())
  await openLevel(page, FIRST_PORT, 1)
  await play(page, LEVEL_1_WIN.slice(0, 3))
  expect(await ads(page), 'never during an attempt').toEqual([])
  await winLevel1(page, LEVEL_1_WIN.slice(3))
  await expect(dialog(page, 'win')).toBeVisible()
  expect(await ads(page), 'the result comes before the ad').toEqual([])

  await dialog(page, 'win').locator('[data-action="replay"]').click()
  await expectInterstitial(page)
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
  expect(await ads(page)).toEqual([{ kind: 'midgame', result: 'completed' }])
  expect(await eventsNamed(page, 'ad_request')).toEqual([{ name: 'ad_request', fields: { kind: 'interstitial', placement: 'between', level: `${FIRST_PORT}:1` } }])
  expect((await savedProfile(page)).resultsSinceInterstitial).toBe(0)
})

test('a loss asks for the interstitial only after the player chose how to go on', async ({ page }) => {
  await loseLevel(page, playerProfile(3), adSearch())
  expect(await ads(page)).toEqual([])
  await dialog(page, 'loss').getByRole('button', { name: 'Try again' }).click()
  await expectInterstitial(page)
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
  expect(await ads(page)).toEqual([{ kind: 'midgame', result: 'completed' }])
})

test('with noAds no interstitial is asked for, the video stays', async ({ page }) => {
  await loseLevel(page, playerProfile(3, { entitlements: ['noAds'] }), adSearch())
  await expect(dialog(page, 'loss').locator('.button-video')).toBeVisible()
  await dialog(page, 'loss').getByRole('button', { name: 'Try again' }).click()
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
  await expect(overlay(page)).toHaveCount(0)
  expect(await ads(page)).toEqual([])
})

test.describe('continue after a loss for a video', () => {
  test('completed: one more waiting place in the same attempt, once', async ({ page }) => {
    await loseLevel(page, playerProfile(3, { streak: 2, boosters: NO_BOOSTERS }), adSearch())
    await expect(queueSlots(page)).toHaveCount(5)
    await dialog(page, 'loss').locator('.button-video').click()
    await expect(overlay(page)).toBeVisible()
    await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
    await expect(queueSlots(page)).toHaveCount(6)
    const saved = await savedProfile(page)
    expect(saved.streak, 'the streak survives').toBe(2)
    expect(saved.boosters).toEqual(NO_BOOSTERS)
    expect(await ads(page)).toEqual([{ kind: 'rewarded', result: 'completed' }])
    expect(await eventsNamed(page, 'ad_reward')).toEqual([{ name: 'ad_reward', fields: { kind: 'rewarded', placement: 'continue', level: `${FIRST_PORT}:2` } }])
  })

  test('a repeated completed signal adds the place once', async ({ page }) => {
    await loseLevel(page, playerProfile(3, { boosters: NO_BOOSTERS }), adSearch('duplicate'))
    await dialog(page, 'loss').locator('.button-video').click()
    await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
    await expect.poll(async () => (await ads(page)).length).toBe(2)
    await expect(queueSlots(page)).toHaveCount(6)
    expect(await eventsNamed(page, 'ad_reward')).toHaveLength(1)
  })

  test('skipped: nothing changes and the loss window stays', async ({ page }) => {
    await loseLevel(page, playerProfile(3, { boosters: NO_BOOSTERS }), adSearch('skipped'))
    await dialog(page, 'loss').locator('.button-video').click()
    await expect.poll(async () => (await ads(page)).length).toBe(1)
    await expect(overlay(page)).toHaveCount(0)
    await expect(dialog(page, 'loss')).toBeVisible()
    await expect(gameScreen(page)).toHaveAttribute('data-phase', 'lost')
    await expect(queueSlots(page)).toHaveCount(5)
    expect(await eventsNamed(page, 'ad_reward')).toEqual([])
  })

  test('error: a short line in the result window, nothing changes', async ({ page }) => {
    await loseLevel(page, playerProfile(3, { boosters: NO_BOOSTERS }), adSearch('error'))
    await dialog(page, 'loss').locator('.button-video').click()
    await expect(dialog(page, 'loss').locator('.video-wait')).toHaveText('The video is not available right now. Nothing has changed.')
    await expect(dialog(page, 'notice')).toHaveCount(0)
    await expect(dialog(page, 'loss')).toBeVisible()
    await expect(gameScreen(page)).toHaveAttribute('data-phase', 'lost')
    await expect(queueSlots(page)).toHaveCount(5)
    expect(await eventsNamed(page, 'ad_reward')).toEqual([])
  })

  test('the video is not offered when the adapter has none', async ({ page }) => {
    await loseLevel(page, playerProfile(3, { boosters: NO_BOOSTERS }), adSearch('unavailable'))
    await expect(dialog(page, 'loss').locator('.button-video')).toHaveCount(0)
  })
})

test('a booster for a video is used at once and costs neither stock nor coins', async ({ page }) => {
  await loseLevel(page, playerProfile(3, { boosters: NO_BOOSTERS, coins: 0 }), adSearch())
  await dialog(page, 'loss').getByRole('button', { name: /^Undo/ }).click()
  const booster = dialog(page, 'booster')
  await booster.locator('.button-video').click()
  await expect(overlay(page)).toBeVisible()
  await expect(booster).toHaveCount(0)
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
  const saved = await savedProfile(page)
  expect(saved.boosters).toEqual(NO_BOOSTERS)
  expect(saved.coins).toBe(0)
  expect((await eventsNamed(page, 'booster_used')).map((event) => event.fields)).toEqual([{ level: `${FIRST_PORT}:2`, booster: 'undo', payment: 'video' }])
})

test('a shuffle paid by a video that fails is used by the next tap without another video', async ({ page }) => {
  // The first shuffle worker finds no layout (as on a board the solver cannot rearrange); the next ones are real.
  let workers = 0
  await page.route('**/shuffle.worker.ts*', (route) => {
    workers += 1
    if (workers > 1) return route.fallback()
    return route.fulfill({ contentType: 'text/javascript', body: `addEventListener('message', () => postMessage({ ok: false, reason: 'unsolvable' }))` })
  })
  await openWith(page, playerProfile(3, { boosters: NO_BOOSTERS, coins: 0 }), adSearch())
  await openLevel(page, FIRST_PORT, 1)
  await idle(page)
  await gameScreen(page).locator('[data-tool="shuffle"]').click()
  await dialog(page, 'booster').locator('.button-video').click()
  await expect(overlay(page)).toBeVisible()
  await expect.poll(() => workers).toBe(1)
  await idle(page)
  expect(await eventsNamed(page, 'booster_used')).toEqual([])

  await gameScreen(page).locator('[data-tool="shuffle"]').click()
  await expect.poll(async () => (await eventsNamed(page, 'booster_used')).map((event) => event.fields)).toEqual([{ level: `${FIRST_PORT}:1`, booster: 'shuffle', payment: 'video' }])
  await expect(dialog(page, 'booster')).toHaveCount(0)
  expect(workers).toBe(2)
  expect(await ads(page), 'one video for one shuffle').toEqual([{ kind: 'rewarded', result: 'completed' }])
  expect(await eventsNamed(page, 'ad_reward')).toHaveLength(1)
  const saved = await savedProfile(page)
  expect(saved.boosters).toEqual(NO_BOOSTERS)
  expect(saved.coins).toBe(0)

  await idle(page)
  await gameScreen(page).locator('[data-tool="shuffle"]').click()
  await expect(dialog(page, 'booster'), 'the credit is spent').toBeVisible()
})

const CHEST = {
  sourceId: 'chest:stars:1',
  kind: 'stars' as const,
  grant: { coins: 50, boosters: { undo: 1, shuffle: 0, space: 0 }, skins: [], vehicles: [], entitlements: [] },
}

/** Opens the waiting chest on arrival and takes it the given way; returns the saved profile. */
async function takeChest(browser: Browser, result: string, take: 'collect' | 'double') {
  const page = await browser.newPage()
  await openWith(page, playerProfile(9, { coins: 0, boosters: NO_BOOSTERS, chests: [CHEST] }), adSearch(result))
  const chest = dialog(page, 'chest')
  await chest.getByRole('button', { name: 'Open the chest' }).click()
  await chest.locator(take === 'double' ? '.button-video' : '[data-action="collect"]').click()
  if (take === 'double' && !REWARDED.includes(result)) {
    await expect.poll(async () => (await ads(page)).length).toBeGreaterThan(0)
    await expect(chest.locator('[data-action="collect"]')).toBeEnabled()
  } else await expect(chest).toBeHidden()
  const saved = await savedProfile(page)
  await page.close()
  return saved
}

test('a chest doubled by a video gives its content twice, once', async ({ browser }) => {
  const single = await takeChest(browser, 'completed', 'collect')
  const doubled = await takeChest(browser, 'duplicate', 'double')
  expect(doubled.coins).toBe(2 * single.coins)
  expect(doubled.boosters.undo).toBe(2 * single.boosters.undo)
  expect(doubled.claimed.filter((sourceId) => sourceId === CHEST.sourceId)).toHaveLength(1)
  for (const result of ['skipped', 'error']) {
    const untouched = await takeChest(browser, result, 'double')
    expect(untouched.coins, result).toBe(0)
    expect(untouched.chests, result).toHaveLength(1)
  }
})

test('while a video is asked for, nothing in the open window can be clicked', async ({ page }) => {
  await openWith(page, playerProfile(9, { coins: 0, boosters: NO_BOOSTERS, chests: [CHEST] }), adSearch('skipped'))
  const chest = dialog(page, 'chest')
  await chest.getByRole('button', { name: 'Open the chest' }).click()
  const take = chest.locator('[data-action="collect"]')
  const box = await take.boundingBox()
  if (!box) throw new Error('the Collect button has no box')
  await chest.locator('.button-video').click()
  await expect(overlay(page)).toBeVisible()
  expect(await chest.evaluate((window: HTMLDialogElement) => window.inert)).toBe(true)
  // A real click where Collect is; Playwright's own click would wait for the button to take input.
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await page.keyboard.press('Enter')
  await expect(overlay(page)).toHaveCount(0)
  await expect(take).toBeEnabled()
  expect(await chest.evaluate((window: HTMLDialogElement) => window.inert)).toBe(false)
  const saved = await savedProfile(page)
  expect(saved.coins).toBe(0)
  expect(saved.chests).toHaveLength(1)
  await take.click()
  await expect(chest).toBeHidden()
  expect((await savedProfile(page)).coins).toBe(CHEST.grant.coins)
})

/** Takes today's login reward the given way; returns the saved profile. */
async function takeLogin(browser: Browser, result: string, take: 'collect' | 'double') {
  const page = await browser.newPage()
  const yesterday = Math.floor(Date.parse(TEST_NOW) / 86_400_000) - 1
  await openWith(page, playerProfile(9, { coins: 0, boosters: NO_BOOSTERS, login: { claims: 1, lastDay: yesterday } }), adSearch(result))
  const login = dialog(page, 'login')
  await login.locator(take === 'double' ? '.button-video' : '[data-action="collect"]').click()
  if (take === 'double' && !REWARDED.includes(result)) {
    await expect.poll(async () => (await ads(page)).length).toBeGreaterThan(0)
    await expect(login.locator('[data-action="collect"]')).toBeEnabled()
  } else await expect(login).toBeHidden()
  const saved = await savedProfile(page)
  await page.close()
  return saved
}

test('the login reward doubled by a video counts twice, once', async ({ browser }) => {
  const single = await takeLogin(browser, 'completed', 'collect')
  const doubled = await takeLogin(browser, 'duplicate', 'double')
  const amounts = (profile: Profile) => [profile.coins, profile.boosters.undo, profile.boosters.shuffle, profile.boosters.space]
  expect(amounts(single).some((amount) => amount > 0), 'the day gives something').toBe(true)
  expect(amounts(doubled)).toEqual(amounts(single).map((amount) => 2 * amount))
  expect(doubled.login.claims).toBe(2)
  for (const result of ['skipped', 'error']) {
    const untouched = await takeLogin(browser, result, 'double')
    expect(amounts(untouched), result).toEqual([0, 0, 0, 0])
    expect(untouched.login.claims, result).toBe(1)
  }
})

test('without ?ads=test the videos stay hidden and the interstitial is only recorded', async ({ page }) => {
  await loseLevel(page, playerProfile(3), `?now=${TEST_NOW}`)
  await expect(dialog(page, 'loss').locator('.button-video')).toHaveCount(0)
  await dialog(page, 'loss').getByRole('button', { name: 'Try again' }).click()
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
  await expect(overlay(page)).toHaveCount(0)
  expect(await ads(page)).toEqual([{ kind: 'midgame', result: 'recorded' }])
})

test('the portal hears about play only while a level is played, once per change and not during an ad', async ({ page }) => {
  await openWith(page, playerProfile(3), adSearch())
  const calls = async () => (await platformLog(page)).sdkCalls
  await expect.poll(calls).toEqual(['loadingFinished'])
  await openLevel(page, FIRST_PORT, 1)
  await expect.poll(calls).toEqual(['loadingFinished', 'gameplayStart'])
  await idle(page)
  await page.keyboard.press('Escape')
  await expect(dialog(page, 'pause')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog(page, 'pause')).toBeHidden()
  await winLevel1(page)
  await expect(dialog(page, 'win')).toBeVisible()
  await dialog(page, 'win').locator('[data-action="replay"]').click()
  await expectInterstitial(page)
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
  await expect
    .poll(calls)
    .toEqual(['loadingFinished', 'gameplayStart', 'gameplayStop', 'gameplayStart', 'gameplayStop', 'gameplayStart'])
  const names = (await platformLog(page)).events.map((event) => event.name)
  expect(names).toEqual(expect.arrayContaining(['level_start', 'level_win', 'level_retry', 'ad_request', 'ad_outcome']))
  const win = (await eventsNamed(page, 'level_win'))[0].fields
  expect(win).toMatchObject({ level: `${FIRST_PORT}:1`, attempt: 1, boosters: 0 })
  expect(win.activeMs).toBeGreaterThan(0)
})

test('Esc during the interstitial does nothing: one request, one way on', async ({ page }) => {
  await openWith(page, playerProfile(3), adSearch())
  await openLevel(page, FIRST_PORT, 1)
  await winLevel1(page)
  await dialog(page, 'win').locator('[data-action="replay"]').click()
  await expect(overlay(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await expect(overlay(page)).toHaveCount(0)
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
  await expect(dialog(page, 'levels')).toHaveCount(0)
  await expect(dialog(page, 'win')).toHaveCount(0)
  expect(await eventsNamed(page, 'ad_request')).toHaveLength(1)
  expect(await eventsNamed(page, 'level_start')).toHaveLength(2)
})

test('Esc during the video to continue does not end the attempt: the place is added and the streak kept', async ({ page }) => {
  await loseLevel(page, playerProfile(3, { streak: 2, boosters: NO_BOOSTERS }), adSearch())
  await dialog(page, 'loss').locator('.button-video').click()
  await expect(overlay(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(overlay(page)).toHaveCount(0)
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
  await expect(queueSlots(page)).toHaveCount(6)
  await expect(dialog(page, 'levels')).toHaveCount(0)
  expect((await savedProfile(page)).streak).toBe(2)
  expect(await eventsNamed(page, 'level_loss')).toEqual([])
  expect(await eventsNamed(page, 'ad_reward')).toHaveLength(1)
})

test('the open Schedule stops gameplay for the portal, closing it starts it again', async ({ page }) => {
  await openWith(page, playerProfile(3), adSearch())
  await openLevel(page, FIRST_PORT, 1)
  const calls = async () => (await platformLog(page)).sdkCalls
  await expect.poll(calls).toEqual(['loadingFinished', 'gameplayStart'])
  await page.locator('[data-tool="more"]').click()
  await page.locator('[data-tool="schedule"]').click()
  await expect(page.locator('dialog.schedule')).toBeVisible()
  await expect.poll(calls).toEqual(['loadingFinished', 'gameplayStart', 'gameplayStop'])
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog.schedule')).toBeHidden()
  await expect.poll(calls).toEqual(['loadingFinished', 'gameplayStart', 'gameplayStop', 'gameplayStart'])
  expect(await eventsNamed(page, 'schedule_open')).toHaveLength(1)
})
