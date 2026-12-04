import { expect, test, type Page } from '@playwright/test'

// Ads and music (WP07) on the temporary page #/lab/platform, which WP08 replaces with the real screens.

interface LabState {
  unlocked: boolean
  contextState: string
  load: Record<'menu' | 'gameplay', string>
  playingTrack: string | null
  trackGains: Record<'menu' | 'gameplay', number>
  musicVolume: number
  sfxVolume: number
  muted: boolean
  muteReasons: { portal: boolean; ad: boolean; hidden: boolean }
  playedCues: string[]
}

async function openLab(page: Page, query = ''): Promise<string[]> {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto(`/${query}#/lab/platform`)
  await expect(page.locator('main.lab')).toBeVisible()
  return errors
}

const audio = (page: Page) =>
  page.evaluate(() => (window as unknown as { docksideLab: { feedback: { state(): LabState } } }).docksideLab.feedback.state())
const adLog = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { docksideLab: { diagnostics: { ads: unknown[]; sdkCalls: string[] } } }).docksideLab.diagnostics,
  )
const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()

test.describe('music', () => {
  test('is fetched on request, starts after the first input, loops on Web Audio and crossfades', async ({ page }) => {
    const errors = await openLab(page)
    expect(await audio(page)).toMatchObject({ unlocked: false, playingTrack: null, load: { menu: 'idle', gameplay: 'idle' } })

    await press(page, 'Load music')
    await press(page, 'Menu music')
    await expect.poll(async () => (await audio(page)).playingTrack).toBe('menu')
    expect(await audio(page)).toMatchObject({
      unlocked: true,
      load: { menu: 'decoded', gameplay: 'decoded' },
      trackGains: { menu: 1, gameplay: 0 },
      musicVolume: 0.28,
      sfxVolume: 0.5,
    })

    await press(page, 'Gameplay music')
    await expect.poll(async () => (await audio(page)).playingTrack).toBe('gameplay')
    expect((await audio(page)).trackGains).toEqual({ menu: 0, gameplay: 1 })

    await press(page, 'Stop music')
    expect((await audio(page)).playingTrack).toBeNull()
    expect(errors).toEqual([])
  })

  test('the Sound and Music toggles are separate', async ({ page }) => {
    await openLab(page)
    await press(page, 'Toggle music')
    expect(await audio(page)).toMatchObject({ musicVolume: 0, sfxVolume: 0.5 })
    await press(page, 'Toggle music')
    await press(page, 'Toggle sound')
    expect(await audio(page)).toMatchObject({ musicVolume: 0.28, sfxVolume: 0 })
  })

  test('is muted while the page is hidden and comes back afterwards', async ({ page }) => {
    await openLab(page)
    await press(page, 'Load music')
    await press(page, 'Menu music')
    await expect.poll(async () => (await audio(page)).playingTrack).toBe('menu')
    const setHidden = (hidden: boolean) =>
      page.evaluate((value) => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => value })
        document.dispatchEvent(new Event('visibilitychange'))
      }, hidden)
    await setHidden(true)
    expect(await audio(page)).toMatchObject({ muted: true, musicVolume: 0, sfxVolume: 0 })
    await setHidden(false)
    expect(await audio(page)).toMatchObject({ muted: false, musicVolume: 0.28, sfxVolume: 0.5 })
  })
})

test.describe('audio unlock on touch', () => {
  test.use({ hasTouch: true })

  test('the context runs after a tap and is resumed when the page becomes visible again', async ({ page }) => {
    await page.addInitScript(() => {
      const Native = window.AudioContext
      window.AudioContext = class extends Native {
        constructor(...args: ConstructorParameters<typeof Native>) {
          super(...args)
          ;(window as unknown as { testContext: AudioContext }).testContext = this
        }
      }
    })
    await openLab(page)
    await page.getByRole('button', { name: 'Menu music', exact: true }).tap()
    await expect.poll(async () => (await audio(page)).contextState).toBe('running')

    await page.evaluate(() => (window as unknown as { testContext: AudioContext }).testContext.suspend())
    expect((await audio(page)).contextState).toBe('suspended')
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
    await expect.poll(async () => (await audio(page)).contextState).toBe('running')
  })
})

test('a move plays at most 2 boat tones', async ({ page }) => {
  await openLab(page)
  await press(page, 'Four departures in one move')
  const cues = (await audio(page)).playedCues
  expect(cues.filter((cue) => cue === 'boatTone')).toHaveLength(2)
  expect(cues[0]).toBe('launch')
})

test.describe('ads in test mode', () => {
  test('an interstitial is a 1 s overlay that mutes the audio and locks, then releases', async ({ page }) => {
    await openLab(page, '?ads=test')
    await press(page, 'Load music')
    await press(page, 'Menu music')
    await expect.poll(async () => (await audio(page)).playingTrack).toBe('menu')
    await press(page, 'Interstitial')
    await expect(page.locator('.ad-overlay')).toHaveText('Ad')
    await expect(page.locator('main.lab')).toHaveAttribute('data-ad-playing', 'true')
    expect(await audio(page)).toMatchObject({ muted: true, musicVolume: 0, muteReasons: { ad: true } })
    await expect(page.locator('.ad-overlay')).toHaveCount(0)
    await expect(page.locator('main.lab')).toHaveAttribute('data-ad-playing', 'false')
    expect(await audio(page)).toMatchObject({ muted: false, musicVolume: 0.28 })
  })

  test('the overlay is Czech in a Czech browser', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'cs-CZ' })
    const page = await context.newPage()
    await openLab(page, '?ads=test')
    await press(page, 'Interstitial')
    await expect(page.locator('.ad-overlay')).toHaveText('Reklama')
    await context.close()
  })

  for (const result of ['completed', 'skipped', 'error']) {
    test(`the video ends as ${result}`, async ({ page }) => {
      await openLab(page, `?ads=test&adResult=${result}`)
      await press(page, 'Rewarded video')
      await expect(page.getByTestId('lab-rewarded')).toHaveText(`lab-1:${result}`)
    })
  }

  test('a repeated completed signal rewards once', async ({ page }) => {
    await openLab(page, '?ads=test&adResult=duplicate')
    await press(page, 'Rewarded video')
    await expect(page.getByTestId('lab-rewarded')).toHaveText('lab-1:completed')
    await expect.poll(async () => (await adLog(page)).ads.length).toBe(2)
    await press(page, 'Rewarded video')
    await expect(page.getByTestId('lab-rewarded')).toHaveText('lab-2:completed')
  })

  test('a second request while the first is open is busy', async ({ page }) => {
    await openLab(page, '?ads=test')
    const outcomes = await page.evaluate(async () => {
      const { platform } = (window as unknown as { docksideLab: { platform: import('../src/platform/types.ts').PlatformAdapter } }).docksideLab
      const first = platform.rewardedBreak({ requestId: 'a', sourceId: 's', placement: 'chest' })
      const second = platform.rewardedBreak({ requestId: 'b', sourceId: 's', placement: 'chest' })
      return (await Promise.all([first, second])).map((result) => result.outcome)
    })
    expect(outcomes).toEqual(['completed', 'busy'])
  })

  test('the video is unavailable on request', async ({ page }) => {
    await openLab(page, '?ads=test&adResult=unavailable')
    await press(page, 'Rewarded video')
    await expect(page.getByTestId('lab-rewarded')).toHaveText('lab-1:unavailable')
  })

  test('gameplay start and stop are merged and stopped by an ad request', async ({ page }) => {
    await openLab(page, '?ads=test')
    await press(page, 'Gameplay start')
    await press(page, 'Gameplay start')
    await press(page, 'Interstitial')
    await expect(page.locator('main.lab')).toHaveAttribute('data-ad-playing', 'false')
    expect((await adLog(page)).sdkCalls).toEqual(['loadingFinished', 'gameplayStart', 'gameplayStop'])
  })
})

test('without ?ads=test the video is unavailable and the interstitial is only recorded', async ({ page }) => {
  await openLab(page)
  await press(page, 'Rewarded video')
  await expect(page.getByTestId('lab-rewarded')).toHaveText('lab-1:unavailable')
  await press(page, 'Interstitial')
  await expect(page.locator('.ad-overlay')).toHaveCount(0)
  expect((await adLog(page)).ads).toEqual([{ kind: 'midgame', result: 'recorded' }])
})
