import { expect, test, type Locator } from '@playwright/test'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import { readFileSync } from 'node:fs'
import { PROFILE_KEY } from '../src/game/meta/types.ts'
import { dialog, openWith, playerProfile, TEST_NOW } from './shell-helpers.ts'
import { shellScaleFor } from '../src/ui/shellScale.ts'

// Shell scale and the port names on the map (WP16): the title screen and the windows grow with a large window, and
// every port point on the map carries its name without touching another name or point.

const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 844, height: 390 },
  { width: 1366, height: 768 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
]

interface Rect {
  x: number
  y: number
  width: number
  height: number
}

const apart = (a: Rect, b: Rect) => a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y

async function rects(locator: Locator): Promise<Rect[]> {
  return locator.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().toJSON()))
}

for (const viewport of VIEWPORTS) {
  test.describe(`${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport })
    const scale = shellScaleFor(viewport.width, viewport.height)

    for (const language of ['cs', 'en'] as const) test(`the map names every port in ${language}, readable and apart from the other names and points`, async ({ page }) => {
      await openWith(page, playerProfile(3, { settings: { language, sound: true, music: true, vibration: true } }))
      await page.locator('main.home [data-action="map"]').click()
      const map = dialog(page, 'map')
      const labels = map.locator('.map-label')
      await expect(labels).toHaveCount(campaign.length)
      await expect(map.locator('.map-frame[data-labels="placed"]')).toBeVisible()
      for (const portId of campaign) {
        const { name } = JSON.parse(readFileSync(`src/content/ports/${portId}/port.json`, 'utf8')) as { name: Record<typeof language, string> }
        await expect(map.locator(`.map-label[data-port-label="${portId}"]`)).toHaveText(name[language])
      }

      // The map is a cover: its picture reaches past the window, and the names stay on the visible part below the bar.
      const picture = (await rects(map.locator('.map-frame')))[0]
      const bar = (await rects(map.locator('.window-head')))[0]
      const left = Math.max(0, picture.x)
      const top = Math.max(bar.y + bar.height, picture.y)
      const frame = { x: left, y: top, width: Math.min(viewport.width, picture.x + picture.width) - left, height: Math.min(viewport.height, picture.y + picture.height) - top }
      const points = await rects(map.locator('.map-point'))
      const names = await rects(labels)
      for (const point of points) {
        expect(point.width).toBeGreaterThanOrEqual(44)
        expect(point.height).toBeGreaterThanOrEqual(44)
      }
      const markerSizes = await map.locator('.map-point').evaluateAll((elements) =>
        elements.map((element) => (element.hasAttribute('data-current') ? 30 : (element as HTMLButtonElement).disabled ? 20 : 26)),
      )
      const fontSizes = await labels.evaluateAll((elements) => elements.map((element) => parseFloat(getComputedStyle(element).fontSize)))
      for (const size of fontSizes) expect(size * scale).toBeGreaterThanOrEqual(11)
      names.forEach((name, index) => {
        expect(name.x, `label ${index} inside the map`).toBeGreaterThanOrEqual(frame.x - 0.5)
        expect(name.x + name.width).toBeLessThanOrEqual(frame.x + frame.width + 0.5)
        expect(name.y).toBeGreaterThanOrEqual(frame.y - 0.5)
        expect(name.y + name.height).toBeLessThanOrEqual(frame.y + frame.height + 0.5)
        names.forEach((other, otherIndex) => {
          if (otherIndex > index) expect(apart(name, other), `labels ${index} and ${otherIndex}`).toBe(true)
        })
        // The visible marker: locked 20 px, open 26 px, the current port 30 px, in the middle of the 44 px target.
        points.forEach((point, pointIndex) => {
          const size = (point.width * markerSizes[pointIndex]) / 44
          const marker = { x: point.x + (point.width - size) / 2, y: point.y + (point.height - size) / 2, width: size, height: size }
          expect(apart(name, marker), `label ${index} and point ${pointIndex}`).toBe(true)
        })
      })
    })

    test('the card of the menu stays inside the picture of the title screen', async ({ page }) => {
      await openWith(page, playerProfile(3))
      await expect(page.locator('main.home')).toHaveAttribute('data-backdrop', 'ready')
      const card = (await rects(page.locator('main.home .home-actions')))[0]
      const picture = (await rects(page.locator('main.home .home-picture')))[0]
      const logo = (await rects(page.locator('main.home .home-logo')))[0]
      expect(card.x, 'card against the left edge of the picture').toBeGreaterThanOrEqual(picture.x - 0.5)
      expect(logo.x, 'logo against the left edge of the picture').toBeGreaterThanOrEqual(picture.x - 0.5)
      expect(card.x + card.width).toBeLessThanOrEqual(viewport.width + 0.5)
    })

    test('the title screen and the windows grow with the window and stay inside it', async ({ page }) => {
      await openWith(page, playerProfile(3))
      const main = page.locator('main.home .home-actions')
      const box = (await rects(main))[0]
      const button = (await rects(page.locator('main.home .home-main')))[0]
      // The column is at most 480 px at the design size, so on a large window it is bigger by the scale.
      expect(box.width).toBeLessThanOrEqual(480 * scale + 1)
      if (scale > 1) expect(box.width).toBeGreaterThan(480)
      expect(button.height).toBeGreaterThanOrEqual(44 * scale - 1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width)
      const layout = (await rects(page.locator('main.home .home-layout')))[0]
      expect(layout.width).toBeLessThanOrEqual(viewport.width + 0.5)
      expect(layout.height).toBeGreaterThanOrEqual(viewport.height - 0.5)
      expect(layout.height).toBeLessThanOrEqual(viewport.height + 1)
      // The ramps of the scene are the grey ramps of the sprite toned as in the game, not flat colour.
      for (const ship of await page.locator('main.home .scene-ship, main.home .scene-next').all()) {
        await expect(ship.locator('.ramp-tint[data-blend="hue"]')).toHaveCSS('mix-blend-mode', 'color')
        await expect(ship.locator('.ramp-tint[data-blend="light"]')).toHaveCSS('mix-blend-mode', 'soft-light')
      }
      for (const ramp of await page.locator('main.home .scene-ramp').all()) await expect(ramp).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
      // The card of the actions stands apart from the ferries of the scene, the next ferries peeking out included.
      for (const ship of await rects(page.locator('main.home .scene-ship, main.home .scene-next:not([data-state="none"])'))) {
        expect(apart(box, ship), `the actions over a ferry at ${JSON.stringify(ship)}`).toBe(true)
      }

      for (const [action, name] of [['settings', 'settings'], ['harbour', 'harbour'], ['logbook', 'logbook']] as const) {
        await page.locator(`main.home [data-action="${action}"]`).click()
        const window = dialog(page, name)
        await expect(window).toBeVisible()
        const frame = (await rects(window.locator('.window-frame')))[0]
        expect(frame.x).toBeGreaterThanOrEqual(-0.5)
        expect(frame.y).toBeGreaterThanOrEqual(-0.5)
        expect(frame.x + frame.width).toBeLessThanOrEqual(viewport.width + 0.5)
        expect(frame.y + frame.height).toBeLessThanOrEqual(viewport.height + 0.5)
        const close = (await rects(window.locator('.window-close')))[0]
        expect(close.width).toBeGreaterThanOrEqual(44 * scale - 1)
        await window.locator('.window-close').click()
        await expect(window).toBeHidden()
      }
    })
  })
}

test.describe('title picture', () => {
  test.use({ viewport: { width: 1366, height: 768 } })

  test('no flat colour shows before the picture of the title screen is loaded', async ({ page }) => {
    let release: () => void = () => undefined
    const slow = new Promise<void>((resolve) => (release = resolve))
    await page.route(/intro-(landscape|portrait)\.webp$/, async (route) => {
      await slow
      await route.continue()
    })
    await page.addInitScript(
      ([key, value]) => localStorage.setItem(key, value),
      [PROFILE_KEY, JSON.stringify(playerProfile(3))],
    )
    await page.goto(`/?now=${TEST_NOW}`, { waitUntil: 'commit' })
    const home = page.locator('main.home')
    await expect(home).toHaveAttribute('data-backdrop', 'pending')
    // The picture and the scene wait for the picture, a stand-in of the same composition is drawn instead of a flat
    // colour, and the menu is usable at once.
    for (const part of ['.home-picture', '.home-fill', '.home-scene']) await expect(home.locator(part)).toHaveCSS('visibility', 'hidden')
    await expect(home).toHaveCSS('background-image', /linear-gradient/)
    await expect(home.locator('.home-logo')).toBeVisible()
    await expect(home.locator('[data-action="main"]')).toBeVisible()
    await home.locator('[data-action="settings"]').click({ timeout: 1000 })
    await expect(dialog(page, 'settings')).toBeVisible()
    release()
    await expect(home).toHaveAttribute('data-backdrop', 'ready')
    for (const part of ['.home-picture', '.home-fill', '.home-scene']) await expect(home.locator(part)).toHaveCSS('visibility', 'visible')
    await expect(home).toHaveCSS('background-image', 'none')
  })


  test('after the wait limit the scene shows over the stand-in, never over a flat colour, and the picture still ends it', async ({ page }) => {
    let release: () => void = () => undefined
    const slow = new Promise<void>((resolve) => (release = resolve))
    await page.route(/intro-(landscape|portrait)\.webp$/, async (route) => {
      await slow
      await route.continue()
    })
    await page.addInitScript(
      ([key, value]) => localStorage.setItem(key, value),
      [PROFILE_KEY, JSON.stringify(playerProfile(3))],
    )
    await page.goto(`/?now=${TEST_NOW}`, { waitUntil: 'commit' })
    const home = page.locator('main.home')
    await expect(home).toHaveAttribute('data-backdrop', 'late', { timeout: 6000 })
    await expect(home.locator('.home-scene')).toHaveCSS('visibility', 'visible')
    await expect(home).toHaveCSS('background-image', /linear-gradient/)
    await page.waitForTimeout(500)
    await expect(home).toHaveCSS('background-image', /linear-gradient/)
    release()
    await expect(home).toHaveAttribute('data-backdrop', 'ready')
    await expect(home).toHaveCSS('background-image', 'none')
  })

  test('the menu is shown within the wait limit when the picture never arrives', async ({ page }) => {
    await page.route(/intro-(landscape|portrait)\.webp$/, (route) => route.abort())
    await openWith(page, playerProfile(3))
    await expect(page.locator('main.home')).toHaveAttribute('data-backdrop', 'late', { timeout: 6000 })
    await expect(page.locator('main.home')).toHaveCSS('background-image', /linear-gradient/)
    await expect(page.locator('main.home [data-action="main"]')).toBeVisible()
  })
})
