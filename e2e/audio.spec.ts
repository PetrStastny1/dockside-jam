import { devices, expect, test, type Page } from '@playwright/test'
import {
  dialog,
  FIRST_PORT,
  gameScreen,
  idle,
  LEVEL_1_WIN,
  openLevel,
  openWith,
  playerProfile,
  audioState,
  savedProfile,
  TEST_NOW,
} from './shell-helpers.ts'

// Sound and music on the real screens (BRIEF §8, §11, §15 point 9), checked through the audio graph that src/main.ts
// exposes in the development server.

const MUSIC_VOLUME = 0.28
const SFX_VOLUME = 0.5
const home = (page: Page) => page.locator('main.home')
const playing = (page: Page) => expect.poll(async () => (await audioState(page)).playingTrack)

/** The first input that unlocks the audio context, on a part of the title screen that does nothing. */
const firstInput = (page: Page) => home(page).locator('.home-logo').click()

async function winLevel1(page: Page) {
  for (const carId of LEVEL_1_WIN) {
    await idle(page)
    await page.locator(`.board .car[data-car="${carId}"]`).click()
  }
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'won')
}

test('music is fetched after the title screen, starts with the first input and crossfades between menu and game', async ({ page }) => {
  const homeShownAtRequest: boolean[] = []
  await page.route('**/music/*.mp3', async (route) => {
    homeShownAtRequest.push((await home(page).count()) === 1)
    await route.continue()
  })
  const errors = await openWith(page, playerProfile(2))
  await expect.poll(async () => (await audioState(page)).load).toEqual({ menu: 'fetched', gameplay: 'fetched' })
  expect(homeShownAtRequest).toEqual([true, true])
  expect(await audioState(page)).toMatchObject({ unlocked: false, wantedTrack: 'menu', playingTrack: null })

  await firstInput(page)
  await playing(page).toBe('menu')
  expect(await audioState(page)).toMatchObject({
    unlocked: true,
    contextState: 'running',
    load: { menu: 'decoded', gameplay: 'decoded' },
    trackGains: { menu: 1, gameplay: 0 },
    musicVolume: MUSIC_VOLUME,
    sfxVolume: SFX_VOLUME,
  })

  await openLevel(page, FIRST_PORT, 1)
  await playing(page).toBe('gameplay')
  expect((await audioState(page)).trackGains).toEqual({ menu: 0, gameplay: 1 })
  // Pause and result keep the gameplay loop; the way home brings the menu loop back.
  await idle(page)
  await page.keyboard.press('Escape')
  await expect(dialog(page, 'pause')).toBeVisible()
  expect((await audioState(page)).playingTrack).toBe('gameplay')
  await dialog(page, 'pause').locator('.window-home').click()
  await expect(home(page)).toBeVisible()
  await playing(page).toBe('menu')
  expect(errors).toEqual([])
})

test('with music switched off nothing is fetched until the player switches it on', async ({ page }) => {
  await openWith(page, playerProfile(2, { settings: { language: null, sound: true, music: false, vibration: true } }))
  await firstInput(page)
  expect(await audioState(page)).toMatchObject({ load: { menu: 'idle', gameplay: 'idle' }, musicVolume: 0, sfxVolume: SFX_VOLUME })
  await home(page).getByRole('button', { name: 'Settings' }).click()
  await dialog(page, 'settings').locator('[data-setting="music"]').click()
  await playing(page).toBe('menu')
  expect((await audioState(page)).musicVolume).toBe(MUSIC_VOLUME)
})

test('Sounds and Music are separate switches, kept in the profile', async ({ page }) => {
  await openWith(page, playerProfile(2))
  await firstInput(page)
  await home(page).getByRole('button', { name: 'Settings' }).click()
  const settings = dialog(page, 'settings')
  await settings.locator('[data-setting="music"]').click()
  expect(await audioState(page)).toMatchObject({ musicVolume: 0, sfxVolume: SFX_VOLUME })
  await settings.locator('[data-setting="music"]').click()
  await settings.locator('[data-setting="sound"]').click()
  expect(await audioState(page)).toMatchObject({ musicVolume: MUSIC_VOLUME, sfxVolume: 0 })
  expect((await savedProfile(page)).settings).toMatchObject({ sound: false, music: true })
  await page.reload()
  await expect(home(page)).toBeVisible()
  expect((await audioState(page)).sfxVolume).toBe(0)
})

test('an ad and a hidden page mute everything, and the sound comes back afterwards', async ({ page }) => {
  await openWith(page, playerProfile(3), `?now=${TEST_NOW}&ads=test`)
  await firstInput(page)
  await playing(page).toBe('menu')
  await openLevel(page, FIRST_PORT, 1)
  await winLevel1(page)
  await dialog(page, 'win').locator('[data-action="replay"]').click()
  await expect(page.locator('.ad-overlay')).toBeVisible()
  expect(await audioState(page)).toMatchObject({ muted: true, muteReasons: { ad: true }, musicVolume: 0, sfxVolume: 0 })
  await expect(page.locator('.ad-overlay')).toHaveCount(0)
  await expect.poll(async () => (await audioState(page)).muted).toBe(false)
  expect(await audioState(page)).toMatchObject({ musicVolume: MUSIC_VOLUME, sfxVolume: SFX_VOLUME })

  const setHidden = (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => value })
      document.dispatchEvent(new Event('visibilitychange'))
    }, hidden)
  await setHidden(true)
  expect(await audioState(page)).toMatchObject({ muted: true, muteReasons: { hidden: true }, musicVolume: 0, sfxVolume: 0 })
  await setHidden(false)
  expect(await audioState(page)).toMatchObject({ muted: false, musicVolume: MUSIC_VOLUME, sfxVolume: SFX_VOLUME })
})

test('moves, the win and an opened chest play their sounds', async ({ page }) => {
  const chest = { sourceId: 'chest:stars:1', kind: 'stars' as const, grant: { coins: 50, boosters: { undo: 0, shuffle: 0, space: 0 }, skins: [], vehicles: [], entitlements: [] } }
  await openWith(page, playerProfile(2, { chests: [chest] }))
  await dialog(page, 'chest').getByRole('button', { name: 'Open the chest' }).click()
  await expect.poll(async () => (await audioState(page)).playedCues).toEqual(['coins'])
  await dialog(page, 'chest').getByRole('button', { name: 'Collect' }).click()
  await openLevel(page, FIRST_PORT, 1)
  await winLevel1(page)
  const cues = (await audioState(page)).playedCues
  expect(cues[1]).toBe('launch')
  expect(cues).toContain('victory')
})

test.describe('on a touch phone', () => {
  const { viewport, deviceScaleFactor, isMobile, hasTouch, userAgent } = devices['Pixel 7']
  test.use({ viewport, deviceScaleFactor, isMobile, hasTouch, userAgent })

  test('the first tap unlocks the audio and the menu music plays', async ({ page }) => {
    await openWith(page, playerProfile(2))
    await home(page).locator('.home-logo').tap()
    await playing(page).toBe('menu')
    expect((await audioState(page)).contextState).toBe('running')
  })
})
