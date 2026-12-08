import { readFileSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import intro from '../src/content/ui/intro.json' with { type: 'json' }
import { dialog, openWith, playerProfile } from './shell-helpers.ts'

// The title screen and the map as covers (BRIEF v1.4 add-on D, points 4–6): the picture fills the window (the surplus
// cut, evenly), nothing blurred shows up to 16:9, a wider window keeps the scale of a 16:9 one with the blurred
// continuation beside it, the ramps lie on the quay edge of the picture and the ports of the map on their places in it.

test.use({ reducedMotion: 'reduce' })

const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 360, height: 640 },
  { width: 375, height: 667 },
  { width: 390, height: 844 },
  { width: 1366, height: 768 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1080 },
]
const WIDEST = 16 / 9
const TOLERANCE = 2

interface Rect {
  x: number
  y: number
  width: number
  height: number
}

const rectOf = async (locator: Locator): Promise<Rect> => (await locator.boundingBox())!

/** Where the cover picture lies: as wide as the window, or as 16:9 of its height when the window is wider. */
function expectedCover(viewport: { width: number; height: number }, picture: { width: number; height: number }) {
  // 1366 × 768 is wider than 16:9 by less than a pixel and is covered whole, as on the game screen.
  const scene = viewport.width - viewport.height * WIDEST < 1 ? viewport.width : viewport.height * WIDEST
  const scale = Math.max(scene / picture.width, viewport.height / picture.height)
  const [width, height] = [picture.width * scale, picture.height * scale]
  return { x: (viewport.width - width) / 2, y: (viewport.height - height) / 2, width, height }
}

const orientationOf = (viewport: { width: number; height: number }) => (viewport.width > viewport.height ? 'landscape' : 'portrait')

async function expectNoBlurUpToWidescreen(page: Page, picture: Rect, viewport: { width: number; height: number }, fill: Locator) {
  if (viewport.width - viewport.height * WIDEST < 1) {
    expect(picture.x).toBeLessThanOrEqual(0.5)
    expect(picture.x + picture.width).toBeGreaterThanOrEqual(viewport.width - 0.5)
    expect(picture.y).toBeLessThanOrEqual(0.5)
    expect(picture.y + picture.height).toBeGreaterThanOrEqual(viewport.height - 0.5)
  } else {
    // Wider than 16:9: the scale of a 16:9 window of the same height, the strips beside it blurred.
    expect(picture.width).toBeCloseTo(viewport.height * WIDEST, 0)
    expect(picture.x).toBeGreaterThan(0)
    await expect(fill).toBeVisible()
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width)
}

for (const viewport of VIEWPORTS) {
  test.describe(`${viewport.width} × ${viewport.height}`, () => {
    test.use({ viewport })
    const orientation = orientationOf(viewport)

    test('the title screen is a cover, its ramps lie on the quay edge of the picture and the controls are whole on screen', async ({ page }) => {
      // A new player has no badges under the menu, so the card is at its lowest and the ferries have the most room.
      await openWith(page, viewport.height <= 667 ? null : playerProfile(3))
      const home = page.locator('main.home')
      await expect(home).toHaveAttribute('data-backdrop', 'ready')
      const picture = await rectOf(home.locator('.home-picture'))
      const expected = expectedCover(viewport, intro[orientation])
      for (const key of ['x', 'y', 'width', 'height'] as const) expect(picture[key]).toBeCloseTo(expected[key], 0)
      await expectNoBlurUpToWidescreen(page, picture, viewport, home.locator('.home-fill'))

      const quay = picture.y + (intro[orientation].quayEdgeY / intro[orientation].height) * picture.height
      const ships = await home.locator('.scene-ship[data-state="docked"]').all()
      expect(ships).toHaveLength(2)
      const card = await rectOf(home.locator('.home-actions'))
      const hidden = (await home.locator('.scene').getAttribute('data-fit')) === 'hidden'
      for (const ship of ships) {
        const box = await rectOf(ship)
        expect(Math.abs(box.y + box.height - quay), `ramp at ${box.y + box.height}, quay edge at ${quay}`).toBeLessThanOrEqual(TOLERANCE)
        if (hidden) {
          // The ferries are left out only when they cannot stand on the edge above the card.
          expect(box.y + box.height, 'ferries hidden though they fit above the card').toBeGreaterThan(card.y)
        } else {
          await expect(ship).toBeVisible()
          expect(box.y + box.height).toBeLessThanOrEqual(card.y + 0.5 + (card.x + card.width <= box.x || box.x + box.width <= card.x ? 1e6 : 0))
        }
      }
      if (viewport.height >= 640) expect(hidden, 'the ferries show on a phone of this height').toBe(false)

      for (const control of ['main', 'map', 'harbour', 'logbook', 'settings']) {
        const box = await rectOf(home.locator(`[data-action="${control}"]`))
        expect(box.x).toBeGreaterThanOrEqual(-0.5)
        expect(box.y).toBeGreaterThanOrEqual(-0.5)
        expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 0.5)
        expect(box.y + box.height).toBeLessThanOrEqual(viewport.height + 0.5)
        expect(box.height).toBeGreaterThanOrEqual(44)
      }
      const logo = await rectOf(home.locator('.home-logo'))
      expect(logo.y).toBeGreaterThanOrEqual(-0.5)
      expect(logo.x + logo.width).toBeLessThanOrEqual(viewport.width + 0.5)
    })

    test('the map is a cover, every port lies on its place in the picture or whole on the visible map, with a target of 44 px', async ({ page }) => {
      await openWith(page, playerProfile(3))
      await page.locator('main.home [data-action="map"]').click()
      const map = dialog(page, 'map')
      await expect(map.locator('.map-stage[data-cover] .map-frame[data-labels="placed"]')).toBeVisible()
      const pictureBox = map.locator('.map-picture')
      await pictureBox.evaluate((image: HTMLImageElement) => image.decode())
      const picture = await rectOf(pictureBox)
      const expected = expectedCover(viewport, { width: orientation === 'landscape' ? 1536 : 1024, height: orientation === 'landscape' ? 1024 : 1536 })
      for (const key of ['x', 'y', 'width', 'height'] as const) expect(picture[key]).toBeCloseTo(expected[key], 0)
      await expectNoBlurUpToWidescreen(page, picture, viewport, map.locator('.map-fill'))

      const bar = await rectOf(map.locator('.window-head'))
      const visible = {
        left: Math.max(0, picture.x),
        right: Math.min(viewport.width, picture.x + picture.width),
        top: Math.max(bar.y + bar.height, picture.y),
        bottom: Math.min(viewport.height, picture.y + picture.height),
      }
      let moved = 0
      for (const portId of campaign) {
        const { mapPos } = JSON.parse(readFileSync(`src/content/ports/${portId}/port.json`, 'utf8')) as { mapPos: Record<string, { x: number; y: number }> }
        const ideal = { x: picture.x + (mapPos[orientation].x / 100) * picture.width, y: picture.y + (mapPos[orientation].y / 100) * picture.height }
        const point = map.locator(`.map-point[data-port="${portId}"]`)
        const box = await rectOf(point)
        const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
        expect(box.width).toBeGreaterThanOrEqual(44)
        expect(box.height).toBeGreaterThanOrEqual(44)
        // The whole target is on the visible map, not under the bar.
        expect(box.x, `${portId} target`).toBeGreaterThanOrEqual(visible.left - 0.5)
        expect(box.x + box.width, `${portId} target`).toBeLessThanOrEqual(visible.right + 0.5)
        expect(box.y, `${portId} target`).toBeGreaterThanOrEqual(visible.top - 0.5)
        expect(box.y + box.height, `${portId} target`).toBeLessThanOrEqual(visible.bottom + 0.5)
        if ((await point.getAttribute('data-moved')) === null) {
          expect(Math.abs(centre.x - ideal.x), `${portId} x`).toBeLessThanOrEqual(TOLERANCE)
          expect(Math.abs(centre.y - ideal.y), `${portId} y`).toBeLessThanOrEqual(TOLERANCE)
        } else {
          moved++
          // Only a port whose place would not leave its whole target on the visible map is moved.
          const half = box.width / 2
          const fits = ideal.x - half >= visible.left && ideal.x + half <= visible.right && ideal.y - half >= visible.top && ideal.y + half <= visible.bottom
          expect(fits, `${portId} was moved though it fits`).toBe(false)
        }
        const label = await rectOf(map.locator(`.map-label[data-port-label="${portId}"]`))
        expect(label.x, `${portId} name`).toBeGreaterThanOrEqual(visible.left - 0.5)
        expect(label.x + label.width, `${portId} name`).toBeLessThanOrEqual(visible.right + 0.5)
        expect(label.y, `${portId} name`).toBeGreaterThanOrEqual(visible.top - 0.5)
        expect(label.y + label.height, `${portId} name`).toBeLessThanOrEqual(visible.bottom + 0.5)
      }
      test.info().annotations.push({ type: 'moved ports', description: String(moved) })
      // The route follows the ports where they are.
      const lines = await map.locator('.map-route line').count()
      expect(lines).toBe(campaign.length - 1)
    })
  })
}
