import { expect, test, type Locator, type Page } from '@playwright/test'
import campaignList from '../src/content/campaign.json' with { type: 'json' }
import { PROFILE_KEY } from '../src/game/meta/types.ts'
import {
  dialog,
  dismissIntros,
  FIRST_PORT,
  gameScreen,
  idle,
  LEVELS_PER_PORT,
  LOSABLE_LEVEL,
  LOSING_EXITS,
  newTestProfile,
  openLevel,
  openWith,
  playerProfile,
  savedProfile,
  SECOND_PORT,
  serveLevel,
  TEST_NOW,
  winLevel1,
  wins,
} from './shell-helpers.ts'

// Shell (WP06): every state of BRIEF §10 through the real navigation, each window with its cross and a way home.

const home = (page: Page) => page.locator('main.home')

/** The window has a visible cross and Home; Esc does what the cross does. */
async function expectWindowChrome(window: Locator) {
  await expect(window.locator('.window-close')).toBeVisible()
  await expect(window.locator('.window-close')).toHaveAccessibleName('Close')
  await expect(window.locator('.window-home')).toHaveAccessibleName('Home')
}

test('from the home screen into the game, level 1 won and the next level started', async ({ page }) => {
  const errors = await openWith(page, null)
  await expect(home(page).getByRole('heading', { level: 1 })).toHaveText('Dockside Jam')
  await expect(home(page)).toContainText(`0/${(campaignPorts() * LEVELS_PER_PORT).toString()} levels`)
  await home(page).getByRole('button', { name: 'Play' }).click()
  await expect(gameScreen(page)).toBeVisible()
  await winLevel1(page)

  // The result comes alone; the first win introduces the streak once, after it.
  const win = dialog(page, 'win')
  await expectWindowChrome(win)
  await expect(dialog(page, 'unlock')).toHaveCount(0)
  await expect(win.locator('.result-star[data-full="true"]')).not.toHaveCount(0)
  await expect(win).toContainText('Win streak: 1')
  await expect(win).toContainText('1 × Undo')
  await win.getByRole('button', { name: 'Next level' }).click()

  const intro = dialog(page, 'unlock')
  await expect(intro).toContainText('Win in a row')
  await intro.getByRole('button', { name: 'Continue' }).click()
  await dismissIntros(page)
  await expect(gameScreen(page).locator('.level-pill')).toHaveText('Level 2')
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')

  const profile = await savedProfile(page)
  expect(profile.levels[`${FIRST_PORT}:1`]).toBeDefined()
  expect(profile.streak).toBe(1)
  expect(profile.attempt?.level).toBe(`${FIRST_PORT}:2`)
  expect(errors).toEqual([])
})

test('a reload restores the progress and Continue opens the next level', async ({ page }) => {
  await openWith(page, playerProfile(1, { coins: 70, streak: 1 }))
  await expect(home(page)).toContainText('1/')
  await expect(home(page)).toContainText('70 coins')
  await page.reload()
  await expect(home(page)).toContainText('70 coins')
  await expect(home(page).locator('.anchor[data-full="true"]')).toHaveCount(1)
  await home(page).getByRole('button', { name: 'Continue' }).click()
  await expect(gameScreen(page).locator('.level-pill')).toHaveText('Level 2')
})

test('loading shows the game name and "Try again" when the data cannot be used', async ({ page }) => {
  await page.route('**/src/content/campaign.json*', (route) => route.fulfill({ contentType: 'text/javascript', body: 'export default []' }))
  await page.goto('/')
  const main = page.locator('main.boot[data-state="error"]')
  await expect(main.getByRole('alert')).toHaveText('The game could not load. Check your connection and try again.')
  await expect(main.getByRole('button', { name: 'Try again' })).toBeVisible()
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Dockside Jam')
})

test('the map shows every port of the campaign, opens a port and starts a level', async ({ page }) => {
  await openWith(page, playerProfile(3))
  const opener = home(page).getByRole('button', { name: 'Levels' })
  await opener.click()
  const map = dialog(page, 'map')
  await expectWindowChrome(map)
  await expect(map.locator('.map-point')).toHaveCount(campaignPorts())
  await expect(map.locator(`.map-point[data-port="${FIRST_PORT}"]`)).toHaveAttribute('data-current', '')
  await expect(map.locator(`.map-point[data-port="${SECOND_PORT}"]`)).toBeDisabled()
  for (const point of await map.locator('.map-point').all()) {
    const box = await point.boundingBox()
    expect(box?.width).toBeGreaterThanOrEqual(44)
    expect(box?.height).toBeGreaterThanOrEqual(44)
  }
  await expect(map.locator('.map-route line[data-sailed="true"]')).toHaveCount(0)

  await map.locator(`.map-point[data-port="${FIRST_PORT}"]`).click()
  const levels = dialog(page, 'levels')
  await expectWindowChrome(levels)
  await expect(levels.locator('.level-button')).toHaveCount(LEVELS_PER_PORT)
  await expect(levels.locator('.level-button[data-next]')).toHaveAttribute('data-level', '4')
  await expect(levels.locator('.level-button[data-level="5"]')).toBeDisabled()
  await expect(levels.locator('.level-button[data-level="1"]')).toHaveAccessibleName('Level 1, 1 star')

  await page.keyboard.press('Escape')
  await expect(levels).toBeHidden()
  await expect(map.locator(`.map-point[data-port="${FIRST_PORT}"]`)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(map).toBeHidden()
  await expect(home(page)).toBeVisible()

  await opener.click()
  await map.locator(`.map-point[data-port="${FIRST_PORT}"]`).click()
  await levels.locator('.level-button[data-level="2"]').click()
  await expect(gameScreen(page).locator('.level-pill')).toHaveText('Level 2')
})

test('the harbour sells the next upgrade after confirming, and opens the ship log', async ({ page }) => {
  await openWith(page, playerProfile(2, { coins: 150 }))
  await home(page).getByRole('button', { name: 'Harbour' }).click()
  const harbour = dialog(page, 'harbour')
  await expectWindowChrome(harbour)
  await expect(harbour).toContainText('Upgrades 0/6')
  await expect(harbour.locator('.upgrade')).toHaveCount(6)
  await expect(harbour.locator('.upgrade[data-state="available"]')).toHaveCount(1)
  await expect(harbour.locator('.upgrade[data-state="later"]')).toHaveCount(5)

  await harbour.getByRole('button', { name: 'Build' }).click()
  const confirm = dialog(page, 'confirm-upgrade')
  await expectWindowChrome(confirm)
  await expect(confirm).toContainText('You have 150 coins')
  await page.keyboard.press('Escape')
  await expect(confirm).toBeHidden()
  expect((await savedProfile(page)).upgrades).toEqual({})

  await harbour.getByRole('button', { name: 'Build' }).click()
  await confirm.getByRole('button', { name: 'Build' }).click()
  await expect(harbour).toContainText('Upgrades 1/6')
  await expect(harbour.locator('.upgrade[data-state="bought"]')).toHaveCount(1)
  await expect(harbour.locator('.harbour-view [data-upgrade]')).toHaveCount(1)
  const saved = await savedProfile(page)
  expect(saved.upgrades[FIRST_PORT]).toBe(1)
  expect(saved.coins).toBe(50)

  // The ship log opened from the harbour returns there.
  await harbour.getByRole('button', { name: 'Ship log' }).click()
  const logbook = dialog(page, 'logbook')
  await expectWindowChrome(logbook)
  await logbook.locator('.window-close').click()
  await expect(logbook).toBeHidden()
  await expect(harbour).toBeVisible()
  await harbour.locator('.window-home').click()
  await expect(harbour).toBeHidden()
  await expect(home(page)).toBeVisible()
})

test('the ship log has stamps, fleet and vehicles', async ({ page }) => {
  await openWith(page, playerProfile(1, { coins: 400 }))
  await home(page).getByRole('button', { name: 'Ship log' }).click()
  const logbook = dialog(page, 'logbook')
  await expect(logbook.getByRole('tab', { name: 'Stamps' })).toHaveAttribute('aria-selected', 'true')
  await expect(logbook.locator('.log-page')).toHaveCount(campaignPorts())
  await expect(logbook).toContainText('3 more stamps to the Caravan')

  await logbook.getByRole('tab', { name: 'Fleet' }).click()
  await expect(logbook.locator('.skin[data-skin="default"]')).toContainText('Equipped')
  await expect(logbook.locator('.skin[data-skin="gold-line"]')).toHaveCount(0)
  // The previews are the sprites of the game: the default skin has hull 1, a port's gold variant is rimmed in gold.
  await expect(logbook.locator('.skin[data-skin="default"] img.hull-sprite')).toHaveAttribute('src', /ferry-1\.webp/)
  await expect(logbook.locator('.skin[data-skin="default"] .ferry-ship')).toHaveCount(0)
  await expect(logbook.locator('.skin[data-gold="true"] .ship-preview[data-gold]').first()).toBeVisible()
  const buyable = logbook.locator('.skin[data-gold="false"]').filter({ has: page.getByRole('button', { name: /^\d+$/ }) }).first()
  const skinId = await buyable.getAttribute('data-skin')
  const portSkin = logbook.locator(`.skin[data-skin="${skinId}"][data-gold="false"]`)
  await portSkin.getByRole('button').click()
  const confirm = dialog(page, 'confirm-skin')
  await expectWindowChrome(confirm)
  await confirm.getByRole('button', { name: 'Buy' }).click()
  await expect(confirm).toBeHidden()
  const bought = await savedProfile(page)
  expect(bought.skins.length).toBe(2)
  await portSkin.getByRole('button', { name: 'Equip' }).click()
  expect((await savedProfile(page)).equippedSkin.skin).toBe(bought.skins[1])

  await logbook.getByRole('tab', { name: 'Fleet' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(logbook.getByRole('tab', { name: 'Vehicles' })).toHaveAttribute('aria-selected', 'true')
  await expect(logbook.locator('.vehicle')).toHaveCount(5)
  await expect(logbook.locator('.vehicle img.vehicle-sprite').first()).toHaveAttribute('src', /car-up-\w\.webp/)
  await expect(logbook.locator('.vehicle .vehicle-body')).toHaveCount(0)
  await expect(logbook.locator('.vehicle[data-unlocked="false"]')).toHaveCount(3)
  await page.keyboard.press('Escape')
  await expect(logbook).toBeHidden()
  await expect(home(page).getByRole('button', { name: 'Ship log' })).toBeFocused()
})

test('daily tasks, weekly challenge and chests are reachable from their badges', async ({ page }) => {
  const chest = { sourceId: 'chest:port:rovinj:10', kind: 'port' as const, grant: { coins: 100, boosters: { undo: 0, shuffle: 1, space: 0 }, skins: [], vehicles: [], entitlements: [] } }
  await openWith(page, playerProfile(10, { chests: [chest] }))
  // The waiting chest opens by itself on arrival (BRIEF §7 order: login reward, chests, news).
  const chestWindow = dialog(page, 'chest')
  await expectWindowChrome(chestWindow)
  await page.keyboard.press('Escape')
  await expect(chestWindow).toBeHidden()
  expect((await savedProfile(page)).coins).toBe(100)
  await expect(home(page).getByRole('button', { name: /chest/ })).toHaveCount(0)

  await home(page).getByRole('button', { name: /^Daily tasks 0\/3$/ }).click()
  const daily = dialog(page, 'daily')
  await expectWindowChrome(daily)
  await expect(daily.locator('.task')).toHaveCount(3)
  await expect(daily).toContainText('New tasks in 12 h 0 min')
  await page.keyboard.press('Escape')
  await expect(home(page).getByRole('button', { name: /^Daily tasks/ })).toBeFocused()

  await home(page).getByRole('button', { name: /^Weekly 0\// }).click()
  const weekly = dialog(page, 'weekly')
  await expectWindowChrome(weekly)
  await expect(weekly).toContainText('7 days left')
  await expect(weekly).toContainText('Weekly chest')
  await weekly.locator('.window-home').click()
  await expect(weekly).toBeHidden()
})

test('a waiting chest opens with a tap and Collect takes its content', async ({ page }) => {
  const chest = { sourceId: 'chest:stars:1', kind: 'stars' as const, grant: { coins: 50, boosters: { undo: 1, shuffle: 0, space: 0 }, skins: [], vehicles: [], entitlements: [] } }
  await openWith(page, playerProfile(9, { chests: [chest] }))
  const window = dialog(page, 'chest')
  await expect(window).toContainText('Star chest')
  await window.getByRole('button', { name: 'Open the chest' }).click()
  await expect(window).toContainText('50 coins')
  await expect(window).toContainText('1 × Undo')
  // The local adapter has no video, so there is no Double button.
  await expect(window.getByRole('button', { name: /video/i })).toHaveCount(0)
  await window.getByRole('button', { name: 'Collect' }).click()
  const saved = await savedProfile(page)
  expect(saved.coins).toBe(50)
  expect(saved.claimed).toContain('chest:stars:1')
})

test('the login reward and its introduction appear once on a new day', async ({ page }) => {
  await openWith(page, { ...playerProfile(1), introsSeen: [], login: { claims: 0, lastDay: null } })
  const intro = dialog(page, 'unlock')
  await expectWindowChrome(intro)
  await expect(intro).toContainText('Come back each day')
  await intro.getByRole('button', { name: 'Continue' }).click()
  const login = dialog(page, 'login')
  await expectWindowChrome(login)
  await expect(login.locator('.login-day')).toHaveCount(7)
  await expect(login.locator('.login-day[data-state="today"]')).toContainText('Day 1')
  await page.keyboard.press('Escape')
  await expect(login).toBeHidden()
  const saved = await savedProfile(page)
  expect(saved.login.claims).toBe(1)
  expect(saved.coins).toBeGreaterThan(0)
  await page.reload()
  await expect(home(page)).toBeVisible()
  await expect(dialog(page, 'login')).toHaveCount(0)
})

test('settings switch the language at once and keep the switches in the profile', async ({ page }) => {
  await openWith(page, playerProfile(1))
  await home(page).getByRole('button', { name: 'Settings' }).click()
  const settings = dialog(page, 'settings')
  await expectWindowChrome(settings)
  await settings.getByRole('button', { name: 'Čeština' }).click()
  await expect(settings.locator('.window-title')).toHaveText('Nastavení')
  await expect(home(page).getByRole('button', { name: 'Pokračovat' })).toBeAttached()
  await expect(page.locator('html')).toHaveAttribute('lang', 'cs')
  await expect(page).toHaveTitle('Dockside Jam')

  const music = settings.getByRole('switch', { name: 'Hudba' })
  await expect(music).toHaveAttribute('aria-checked', 'true')
  await music.click()
  await expect(music).toHaveAttribute('aria-checked', 'false')
  const saved = await savedProfile(page)
  expect(saved.settings).toEqual({ language: 'cs', sound: true, music: false, vibration: true })

  await page.reload()
  await expect(home(page).getByRole('heading', { level: 1 })).toHaveText('Dockside Jam')
})

test('pause: Esc opens it, the cross resumes, Settings return to it, Home asks before leaving a played level', async ({ page }) => {
  await openWith(page, playerProfile(1, { streak: 1 }))
  await openLevel(page, FIRST_PORT, 2)
  await page.keyboard.press('Escape')
  const pause = dialog(page, 'pause')
  await expectWindowChrome(pause)
  await expect(gameScreen(page)).toHaveAttribute('data-paused', 'true')
  await expect(gameScreen(page)).toHaveAttribute('data-locked', '')
  await page.keyboard.press('Escape')
  await expect(pause).toBeHidden()
  await expect(gameScreen(page)).not.toHaveAttribute('data-paused')

  await gameScreen(page).locator('.pause-button').click()
  await pause.getByRole('button', { name: 'Settings' }).click()
  const settings = dialog(page, 'settings')
  await page.keyboard.press('Escape')
  await expect(settings).toBeHidden()
  await expect(pause).toBeVisible()
  await expect(pause.getByRole('button', { name: 'Settings' })).toBeFocused()
  await pause.getByRole('button', { name: 'Continue' }).click()

  // An accepted exit makes the attempt played; leaving and restarting then ask first.
  await idle(page)
  await page.locator('.board .car[data-car="0"]').click()
  await idle(page)
  await page.keyboard.press('Escape')
  await pause.getByRole('button', { name: 'Restart' }).click()
  const restart = dialog(page, 'confirm-restart')
  await expectWindowChrome(restart)
  await restart.getByRole('button', { name: 'Stay' }).click()
  await expect(restart).toBeHidden()
  await pause.locator('.window-home').click()
  const leave = dialog(page, 'confirm-leave')
  await expect(leave.locator('.window-close')).toBeVisible()
  await expect(leave.getByRole('button', { name: 'Leave to home' })).toBeVisible()
  await leave.locator('.window-close').click()
  await expect(leave).toBeHidden()
  await expect(pause).toBeVisible()
  expect((await savedProfile(page)).streak).toBe(1)

  await pause.locator('.window-home').click()
  await leave.getByRole('button', { name: 'Leave to home' }).click()
  await expect(home(page)).toBeVisible()
  const saved = await savedProfile(page)
  expect(saved.streak).toBe(0)
  expect(saved.attempt).toBeNull()
})

test('Home of the settings over a played level asks before leaving and then ends the streak', async ({ page }) => {
  await openWith(page, playerProfile(1, { streak: 1 }))
  await openLevel(page, FIRST_PORT, 2)
  await idle(page)
  await page.locator('.board .car[data-car="0"]').click()
  await idle(page)
  await page.keyboard.press('Escape')
  await dialog(page, 'pause').getByRole('button', { name: 'Settings' }).click()
  const settings = dialog(page, 'settings')
  await settings.locator('.window-home').click()
  const leave = dialog(page, 'confirm-leave')
  await expect(leave).toBeVisible()
  await expect(gameScreen(page)).toBeVisible()
  await leave.getByRole('button', { name: 'Stay' }).click()
  await expect(settings).toBeVisible()
  expect((await savedProfile(page)).streak).toBe(1)

  await settings.locator('.window-home').click()
  await leave.getByRole('button', { name: 'Leave to home' }).click()
  await expect(home(page)).toBeVisible()
  await expect(gameScreen(page)).toHaveCount(0)
  const saved = await savedProfile(page)
  expect(saved.streak).toBe(0)
  expect(saved.attempt).toBeNull()
})

test('Home of a notice over a played level asks before leaving and then ends the streak', async ({ page }) => {
  await page.addInitScript((key) => {
    const write = Storage.prototype.setItem
    Storage.prototype.setItem = function (name: string, value: string) {
      if (name === key && sessionStorage.getItem('fail-saves')) throw new DOMException('full', 'QuotaExceededError')
      write.call(this, name, value)
    }
  }, PROFILE_KEY)
  await openWith(page, playerProfile(1, { streak: 1 }))
  await openLevel(page, FIRST_PORT, 2)
  await idle(page)
  // The save of the accepted exit fails and opens the notice over the level; later saves work again.
  await page.evaluate(() => sessionStorage.setItem('fail-saves', '1'))
  await page.locator('.board .car[data-car="0"]').click()
  const notice = dialog(page, 'notice')
  await expect(notice).toBeVisible()
  await page.evaluate(() => sessionStorage.removeItem('fail-saves'))
  await notice.locator('.window-home').click()
  const leave = dialog(page, 'confirm-leave')
  await expect(leave).toBeVisible()
  await expect(notice).toBeVisible()
  await expect(gameScreen(page)).toBeVisible()

  await leave.getByRole('button', { name: 'Leave to home' }).click()
  await expect(home(page)).toBeVisible()
  await expect(notice).toHaveCount(0)
  const saved = await savedProfile(page)
  expect(saved.streak).toBe(0)
  expect(saved.attempt).toBeNull()
})

test('restart of a level not played yet needs no confirmation', async ({ page }) => {
  await openWith(page, playerProfile(1))
  await openLevel(page, FIRST_PORT, 2)
  await page.keyboard.press('Escape')
  await dialog(page, 'pause').getByRole('button', { name: 'Restart' }).click()
  await expect(dialog(page, 'confirm-restart')).toHaveCount(0)
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
  await expect(gameScreen(page)).not.toHaveAttribute('data-paused')
})

test('a booster without stock opens the purchase window with price and wallet', async ({ page }) => {
  await openWith(page, playerProfile(1, { coins: 100 }))
  await openLevel(page, FIRST_PORT, 2)
  const space = page.getByRole('button', { name: /^\+1 space/ })
  await page.getByRole('button', { name: 'More' }).click()
  await space.click()
  const booster = dialog(page, 'booster')
  await expectWindowChrome(booster)
  await expect(booster).toContainText('You have 100 coins')
  await expect(gameScreen(page)).toHaveAttribute('data-paused', 'true')
  await page.keyboard.press('Escape')
  await expect(booster).toBeHidden()
  await expect(space).toBeFocused()
  expect((await savedProfile(page)).coins).toBe(100)

  await space.click()
  await booster.getByRole('button', { name: 'Use for 60' }).click()
  await expect(booster).toBeHidden()
  await idle(page)
  await expect(page.locator('.queue-free')).toHaveText('6 free places')
  expect((await savedProfile(page)).coins).toBe(40)
})

test('a booster in stock is used at once and paid from the stock', async ({ page }) => {
  await openWith(page, playerProfile(1))
  await openLevel(page, FIRST_PORT, 2)
  await idle(page)
  await page.locator('.board .car[data-car="0"]').click()
  await idle(page)
  await page.getByRole('button', { name: /^Undo/ }).click()
  await idle(page)
  await expect(dialog(page, 'booster')).toHaveCount(0)
  // Level 1 is won with a streak of 0, so there is no gift; the stock pays.
  expect((await savedProfile(page)).boosters.undo).toBe(1)
})

test.describe('a lost level', () => {
  test.beforeEach(async ({ page }) => {
    await serveLevel(page, 2, LOSABLE_LEVEL)
    await openWith(page, playerProfile(1, { streak: 3, coins: 0 }))
    await openLevel(page, FIRST_PORT, 2)
    for (const carId of LOSING_EXITS) {
      await idle(page)
      await page.locator(`.board .car[data-car="${carId}"]`).click()
    }
    await expect(gameScreen(page)).toHaveAttribute('data-phase', 'lost')
  })

  test('shows the reason, the queue, the streak at stake and the usable boosters', async ({ page }) => {
    const loss = dialog(page, 'loss')
    await expectWindowChrome(loss)
    await expect(loss).toContainText('The waiting places are full.')
    await expect(loss).toContainText('5/5 waiting places taken')
    await expect(loss).toContainText('Streak 3 will be lost')
    await expect(loss.getByRole('button', { name: /^Undo/ })).toBeVisible()
    await expect(loss.getByRole('button', { name: /^\+1 space/ })).toBeVisible()
    await expect(loss.getByRole('button', { name: /^Shuffle/ })).toHaveCount(0)
    await expect(loss.getByRole('button', { name: /video/ })).toHaveCount(0)
    // The streak is kept until the player chooses how to go on.
    expect((await savedProfile(page)).streak).toBe(3)
  })

  test('Undo from the loss window brings the level back and keeps the streak', async ({ page }) => {
    await dialog(page, 'loss').getByRole('button', { name: /^Undo/ }).click()
    await idle(page)
    await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
    await expect(dialog(page, 'loss')).toHaveCount(0)
    expect((await savedProfile(page)).streak).toBe(3)
  })

  test('the cross opens the level list and ends the streak', async ({ page }) => {
    await page.keyboard.press('Escape')
    await expect(dialog(page, 'levels')).toBeVisible()
    await expect(dialog(page, 'map')).toBeVisible()
    const saved = await savedProfile(page)
    expect(saved.streak).toBe(0)
    expect(saved.attempt).toBeNull()
  })

  test('Try again starts the level again', async ({ page }) => {
    await dialog(page, 'loss').getByRole('button', { name: 'Try again' }).click()
    await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
    await expect(page.locator('.board .car')).toHaveCount(LOSABLE_LEVEL.cars.length)
    expect((await savedProfile(page)).streak).toBe(0)
  })

  test('Home from the loss window leads home', async ({ page }) => {
    await dialog(page, 'loss').locator('.window-home').click()
    await expect(home(page)).toBeVisible()
  })
})

test('the cross of a win opens the level list of the port', async ({ page }) => {
  await openWith(page, { ...playerProfile(0), introsSeen: ['streak', 'chest', 'upgrade', 'dailyTasks', 'login'] })
  await home(page).getByRole('button', { name: 'Play' }).click()
  await winLevel1(page)
  const win = dialog(page, 'win')
  await expect(win).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog(page, 'levels')).toBeVisible()
  await expect(dialog(page, 'levels').locator('.level-button[data-next]')).toHaveAttribute('data-level', '2')
})

test('after the last level of a port: stamp, next port unlocked, the stamp news and the voyage', async ({ page }) => {
  // Every level but the first is won, so winning level 1 is the last first win of the port.
  await openWith(page, playerProfile(0, { levels: wins(FIRST_PORT, 2, LEVELS_PER_PORT) }))
  await openLevel(page, FIRST_PORT, 1)
  await winLevel1(page)
  const win = dialog(page, 'win')
  await expect(win).toContainText('stamp earned')
  await expect(win).toContainText('is open')
  await win.getByRole('button', { name: 'Set sail' }).click()

  // The stamp news comes after the result, before the voyage.
  const news = dialog(page, 'unlock')
  await expectWindowChrome(news)
  await expect(news).toContainText('stamp is in your Ship log')
  await news.getByRole('button', { name: 'Continue' }).click()

  const voyage = dialog(page, 'voyage')
  await expectWindowChrome(voyage)
  const next = voyage.getByRole('button', { name: 'Next port' })
  await expect(next).toBeEnabled()
  await next.click()
  const levels = dialog(page, 'levels')
  await expect(levels.locator('.level-button[data-next]')).toHaveAttribute('data-level', '1')
  await expect(dialog(page, 'map').locator(`.map-point[data-port="${SECOND_PORT}"]`)).toBeEnabled()
  await expect(dialog(page, 'map').locator('.map-route line[data-sailed="true"]')).toHaveCount(1)

  const saved = await savedProfile(page)
  expect(saved.stamps).toEqual([FIRST_PORT])

  // The news was shown once, so the home screen has none.
  await levels.locator('.window-home').click()
  await expect(home(page).getByRole('button', { name: 'Ship log' })).toBeVisible()
  await expect(news).toHaveCount(0)
  await home(page).getByRole('button', { name: 'Ship log' }).click()
  await expect(dialog(page, 'logbook')).toContainText(`1/${campaignPorts()} stamps`)
})

test('the voyage cross opens the map at once', async ({ page }) => {
  await openWith(page, playerProfile(0, { levels: wins(FIRST_PORT, 2, LEVELS_PER_PORT) }))
  await openLevel(page, FIRST_PORT, 1)
  await winLevel1(page)
  await dialog(page, 'win').getByRole('button', { name: 'Set sail' }).click()
  await dismissIntros(page)
  await expect(dialog(page, 'voyage')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog(page, 'map')).toBeVisible()
  await expect(dialog(page, 'voyage')).toHaveCount(0)
})

test('a save that fails shows the warning that changes may be lost', async ({ page }) => {
  await page.addInitScript((key) => {
    const write = Storage.prototype.setItem
    Storage.prototype.setItem = function (name: string, value: string) {
      if (name === key && sessionStorage.getItem('fail-saves')) throw new DOMException('full', 'QuotaExceededError')
      write.call(this, name, value)
    }
  }, PROFILE_KEY)
  await openWith(page, playerProfile(1))
  await page.evaluate(() => sessionStorage.setItem('fail-saves', '1'))
  await home(page).getByRole('button', { name: 'Continue' }).click()
  const notice = dialog(page, 'notice')
  await expectWindowChrome(notice)
  await expect(notice.getByRole('alert')).toHaveText('Your progress could not be saved. Changes may be lost when the page reloads.')
})

test('an unreadable saved profile shows a clear notice and starts a new game', async ({ page }) => {
  await page.addInitScript((key) => localStorage.setItem(key, '{broken'), PROFILE_KEY)
  await page.goto(`/?now=${TEST_NOW}`)
  const notice = dialog(page, 'notice')
  await expect(notice.getByRole('alert')).toHaveText('Saved progress could not be read, so a new game has started.')
  await notice.getByRole('button', { name: 'Continue' }).click()
  await expect(home(page).getByRole('button', { name: 'Play' })).toBeVisible()
})

test('?now= sets the clock of the daily features', async ({ page }) => {
  await openWith(page, playerProfile(3), '?now=2026-12-07T23:30:00Z')
  await home(page).getByRole('button', { name: /^Daily tasks/ }).click()
  await expect(dialog(page, 'daily')).toContainText('New tasks in 0 h 30 min')
})

test('every target on the home screen and in a window is at least 44 × 44 px on the smallest screens', async ({ page }) => {
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 568, height: 320 },
  ]) {
    await page.setViewportSize(viewport)
    await openWith(page, playerProfile(10, { coins: 500 }))
    for (const target of await home(page).locator('button').all()) {
      const box = await target.boundingBox()
      expect(box?.width, await target.textContent() ?? '').toBeGreaterThanOrEqual(44)
      expect(box?.height).toBeGreaterThanOrEqual(44)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width)
    await home(page).getByRole('button', { name: 'Harbour' }).click()
    for (const target of await dialog(page, 'harbour').locator('button').all()) {
      await target.scrollIntoViewIfNeeded()
      const box = await target.boundingBox()
      expect(box?.width).toBeGreaterThanOrEqual(44)
      expect(box?.height).toBeGreaterThanOrEqual(44)
    }
  }
})

test('the title scene follows the times of the brief', async ({ page }) => {
  await page.clock.install()
  await openWith(page, null)
  const actor = (name: string) => page.locator(`.scene [data-actor="${name}"]`).first()
  await expect(actor('redCar')).toHaveAttribute('data-state', 'parked')
  await expect(actor('queue')).toHaveAttribute('data-state', 'two')
  await page.clock.runFor(1000)
  await expect(actor('redCar')).toHaveAttribute('data-state', 'gone')
  await expect(actor('leftDeck')).toHaveAttribute('data-state', 'full')
  await page.clock.runFor(1000)
  await expect(actor('blueShip')).toHaveAttribute('data-state', 'docked')
  await page.clock.runFor(1000)
  await expect(actor('queue')).toHaveAttribute('data-state', 'none')
  await expect(actor('blueShip')).toHaveAttribute('data-state', 'gone')
  await page.clock.runFor(600)
  await expect(actor('yellowCar')).toHaveAttribute('data-state', 'gone')
  await expect(actor('yellowShip')).toHaveAttribute('data-state', 'docked')
  await page.clock.runFor(600)
  await expect(actor('yellowShip')).toHaveAttribute('data-state', 'gone')
  await page.clock.runFor(3800)
  await expect(actor('redCar')).toHaveAttribute('data-state', 'parked')
  await expect(actor('yellowShip')).toHaveAttribute('data-state', 'docked')
})

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('the title scene is a still picture with room in the waiting row', async ({ page }) => {
    await openWith(page, null)
    await expect(page.locator('.scene')).toHaveAttribute('data-motion', 'still')
    await page.waitForTimeout(1200)
    await expect(page.locator('.scene [data-actor="redCar"]')).toHaveAttribute('data-state', 'parked')
    await expect(page.locator('.scene-slot')).toHaveCount(5)
    // BRIEF v1.4: colours are told apart by colour alone, the ramps carry no symbol.
    await expect(page.locator('.scene .symbol, .scene-ramp')).toHaveCount(0)
  })
})

test.describe('with a Czech browser', () => {
  test.use({ locale: 'cs-CZ' })

  test('the home screen and its windows are Czech', async ({ page }) => {
    await openWith(page, newTestProfile())
    await expect(home(page).getByRole('button', { name: 'Hrát' })).toBeVisible()
    await home(page).getByRole('button', { name: 'Úrovně' }).click()
    await expect(dialog(page, 'map').locator('.window-close')).toHaveAccessibleName('Zavřít')
    await expect(dialog(page, 'map').locator('.window-home')).toHaveAccessibleName('Na úvod')
    await expect(dialog(page, 'map').locator(`.map-point[data-port="${SECOND_PORT}"]`)).toHaveAccessibleName('Split, zamčeno')
  })
})

function campaignPorts(): number {
  return campaignList.length
}
