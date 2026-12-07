import { expect, test, type Page } from '@playwright/test'
import { PROFILE_KEY } from '../src/game/meta/types.ts'
import { dialog, FIRST_PORT, gameScreen, idle, openLevel, openWith, platformLog, playerProfile } from './shell-helpers.ts'

// The rotate prompt (BRIEF, "Výzva k otočení a rozložení nábřeží s předností", v1.3): a touch device held in landscape
// with a window lower than 500 px shows "Rotate your phone" over the whole game, which stands still until the device is
// turned back. A desktop with a mouse keeps the low-window layout.

const PORTRAIT = { width: 390, height: 844 }
const LANDSCAPE = { width: 844, height: 390 }
const prompt = (page: Page) => page.locator('dialog.rotate-prompt')
const calls = async (page: Page) => (await platformLog(page)).sdkCalls
/** Level 1: car 1 (blue, up) boards the blue left ferry at once. */
const car = (page: Page) => page.locator('.board .car[data-car="1"]')

test.describe('on a touch phone', () => {
  test.use({ viewport: PORTRAIT, isMobile: true, hasTouch: true })

  test('landscape shows the prompt over the game, which stands still; turning back resumes it', async ({ page }) => {
    await openWith(page, playerProfile(0))
    await openLevel(page, FIRST_PORT, 1)
    await idle(page)
    await expect(prompt(page)).toBeHidden()
    await expect.poll(() => calls(page)).toEqual(['loadingFinished', 'gameplayStart'])

    await page.setViewportSize(LANDSCAPE)
    await expect(prompt(page)).toBeVisible()
    await expect(prompt(page)).toHaveText('Rotate your phone')
    await expect(prompt(page)).toBeInViewport({ ratio: 1 })
    const box = await prompt(page).boundingBox()
    expect(box).toMatchObject({ x: 0, y: 0, width: LANDSCAPE.width, height: LANDSCAPE.height })
    await expect(gameScreen(page)).toHaveAttribute('data-paused', 'true')
    await expect(gameScreen(page)).toHaveAttribute('data-locked', '')
    await expect.poll(() => calls(page)).toEqual(['loadingFinished', 'gameplayStart', 'gameplayStop'])
    // A tap where the car is lands on the prompt and moves nothing.
    const hit = await car(page).evaluate((element) => {
      const rect = element.getBoundingClientRect()
      return document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)?.closest('dialog')?.className ?? null
    })
    expect(hit).toBe('rotate-prompt')
    await page.touchscreen.tap(10, 10)
    await expect(car(page)).toHaveCount(1)

    await page.setViewportSize(PORTRAIT)
    await expect(prompt(page)).toBeHidden()
    await expect(gameScreen(page)).not.toHaveAttribute('data-paused')
    await expect(gameScreen(page)).not.toHaveAttribute('data-locked')
    await expect.poll(() => calls(page)).toEqual(['loadingFinished', 'gameplayStart', 'gameplayStop', 'gameplayStart'])
    await car(page).tap()
    await expect(car(page)).toHaveCount(0)
    await idle(page)
    await expect(page.locator('.berth[data-berth="0"] .deck-unit[data-filled]')).toHaveCount(1)
  })

  test('a level opened in landscape waits behind the prompt and starts after turning', async ({ page }) => {
    await openWith(page, playerProfile(0))
    await page.setViewportSize(LANDSCAPE)
    // The prompt belongs to the game only.
    await expect(prompt(page)).toHaveCount(0)
    await openLevel(page, FIRST_PORT, 1)
    await expect(prompt(page)).toBeVisible()
    await expect(gameScreen(page)).toHaveAttribute('data-paused', 'true')
    expect(await calls(page)).toEqual(['loadingFinished'])
    await page.setViewportSize(PORTRAIT)
    await expect(prompt(page)).toBeHidden()
    await expect.poll(() => calls(page)).toEqual(['loadingFinished', 'gameplayStart'])
    await expect(gameScreen(page)).not.toHaveAttribute('data-paused')
  })

  test('a prompt closed without turning (Android Back) comes back, and turning still resumes the game', async ({ page }) => {
    await openWith(page, playerProfile(0))
    await openLevel(page, FIRST_PORT, 1)
    await idle(page)
    await page.setViewportSize(LANDSCAPE)
    await expect(prompt(page)).toBeVisible()
    await prompt(page).evaluate((element: HTMLDialogElement) => element.close())
    await expect(prompt(page)).toBeVisible()
    await expect(prompt(page)).toHaveJSProperty('open', true)
    await expect(gameScreen(page)).toHaveAttribute('data-paused', 'true')
    await page.setViewportSize(PORTRAIT)
    await expect(prompt(page)).toBeHidden()
    await expect(gameScreen(page)).not.toHaveAttribute('data-paused')
    await expect.poll(() => calls(page)).toEqual(['loadingFinished', 'gameplayStart', 'gameplayStop', 'gameplayStart'])
    await car(page).tap()
    await expect(car(page)).toHaveCount(0)
  })

  test('a game paused by hand stays paused after turning back', async ({ page }) => {
    await openWith(page, playerProfile(0))
    await openLevel(page, FIRST_PORT, 1)
    await idle(page)
    await page.locator('.pause-button').tap()
    await expect(dialog(page, 'pause')).toBeVisible()
    await expect.poll(() => calls(page)).toEqual(['loadingFinished', 'gameplayStart', 'gameplayStop'])

    await page.setViewportSize(LANDSCAPE)
    await expect(prompt(page)).toBeVisible()
    // The prompt stands over the pause window too.
    const top = await page.evaluate(() => document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2)?.closest('dialog')?.className)
    expect(top).toBe('rotate-prompt')

    await page.setViewportSize(PORTRAIT)
    await expect(prompt(page)).toBeHidden()
    await expect(dialog(page, 'pause')).toBeVisible()
    await expect(gameScreen(page)).toHaveAttribute('data-paused', 'true')
    expect(await calls(page)).toEqual(['loadingFinished', 'gameplayStart', 'gameplayStop'])
    await dialog(page, 'pause').locator('.window-close').click()
    await expect(gameScreen(page)).not.toHaveAttribute('data-paused')
    await expect.poll(() => calls(page)).toEqual(['loadingFinished', 'gameplayStart', 'gameplayStop', 'gameplayStart'])
  })

  test('a save notice caused in landscape waits behind the prompt and opens after turning', async ({ page }) => {
    await page.addInitScript((key) => {
      const write = Storage.prototype.setItem
      Storage.prototype.setItem = function (name: string, value: string) {
        if (name === key && sessionStorage.getItem('fail-saves')) throw new DOMException('full', 'QuotaExceededError')
        write.call(this, name, value)
      }
    }, PROFILE_KEY)
    await openWith(page, playerProfile(0))
    await page.setViewportSize(LANDSCAPE)
    await page.evaluate(() => sessionStorage.setItem('fail-saves', '1'))
    await openLevel(page, FIRST_PORT, 1)
    await expect(prompt(page)).toBeVisible()
    // The failed save of entering the level has queued the notice; it stays closed while the prompt is up.
    await page.waitForTimeout(300)
    await expect(dialog(page, 'notice')).toHaveCount(0)
    const top = await page.evaluate(() => document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2)?.closest('dialog')?.className)
    expect(top).toBe('rotate-prompt')

    await page.setViewportSize(PORTRAIT)
    await expect(prompt(page)).toBeHidden()
    await expect(dialog(page, 'notice')).toBeVisible()
  })

  test('in Czech the prompt says "Otoč telefon"', async ({ page }) => {
    await openWith(page, playerProfile(0, { settings: { language: 'cs', sound: true, music: true, vibration: true } }))
    await openLevel(page, FIRST_PORT, 1)
    await page.setViewportSize(LANDSCAPE)
    await expect(prompt(page)).toHaveText('Otoč telefon')
  })
})

test('a desktop with a mouse and a low window gets no prompt and keeps playing', async ({ page }) => {
  await page.setViewportSize(LANDSCAPE)
  await openWith(page, playerProfile(0))
  await openLevel(page, FIRST_PORT, 1)
  await idle(page)
  await expect(prompt(page)).toBeHidden()
  await expect(gameScreen(page)).not.toHaveAttribute('data-paused')
  await expect.poll(() => calls(page)).toEqual(['loadingFinished', 'gameplayStart'])
  // The landscape scene of add-on C, on the landscape picture.
  await expect(gameScreen(page)).toHaveAttribute('data-orientation', 'landscape')
  await car(page).click()
  await expect(car(page)).toHaveCount(0)
})
