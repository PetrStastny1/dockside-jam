import { mkdirSync } from 'node:fs'
import { test } from '@playwright/test'
import { dialog, openWith, playerProfile } from './shell-helpers.ts'

// Snapshots of the title screen and the map as covers (BRIEF v1.4 add-on D, points 4–6), for Petr's review:
//   SCREENS=1 E2E_PORT=43451 npx playwright test e2e/cover-screens.spec.ts
// The files land in docs/design/v14/d6/ as intro-<w>x<h>.png and map-<w>x<h>.png.

test.skip(!process.env.SCREENS, 'Set SCREENS=1 to take the cover snapshots.')
test.use({ reducedMotion: 'reduce' })

const OUT = 'docs/design/v14/d6'
const SIZES = [
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
  { width: 1366, height: 768 },
  { width: 2560, height: 1080 },
  { width: 390, height: 844 },
]

for (const { width, height } of SIZES) {
  test(`title screen and map at ${width} × ${height}`, async ({ page }) => {
    mkdirSync(OUT, { recursive: true })
    await page.setViewportSize({ width, height })
    await openWith(page, playerProfile(3))
    await page.locator('main.home[data-backdrop="ready"]').waitFor()
    await page.screenshot({ path: `${OUT}/intro-${width}x${height}.png` })
    await page.locator('main.home [data-action="map"]').click()
    await page.locator('dialog[data-window="map"] .map-frame[data-labels="placed"]').waitFor()
    await dialog(page, 'map').locator('.map-picture').evaluate((image: HTMLImageElement) => image.decode())
    await page.screenshot({ path: `${OUT}/map-${width}x${height}.png` })
  })
}
