import { expect, test } from '@playwright/test'
import { fullestLane, laneFit, openFullest } from './fullest-lane.ts'
import { readScene } from './sketch-measure.ts'

// The fullest lane of the campaign takes the larger cars with the gaps of the reference on every window of the
// finished screen (BRIEF v1.4, "Doplněk k WP21f: nejplnější pruh"): no car or arrow off the asphalt, none over a car.

test.use({ reducedMotion: 'reduce' })

const lane = fullestLane()

test('the fullest lane of the campaign is a full column of six vehicles', () => {
  expect({ levelId: lane.levelId, line: lane.line, index: lane.index, cars: lane.carIds.length }).toEqual({ levelId: 'geiranger:18', line: 'column', index: 0, cars: 6 })
})

const WINDOWS = [
  { width: 390, height: 844 },
  { width: 432, height: 768 },
  { width: 1366, height: 768 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
  { width: 2560, height: 1080 },
  { width: 844, height: 390 },
]

for (const viewport of WINDOWS) {
  test(`${viewport.width} × ${viewport.height}: the fullest lane fits its line of asphalt`, async ({ page }) => {
    await page.setViewportSize(viewport)
    const errors = await openFullest(page, lane)
    const fit = laneFit(await readScene(page), lane)
    expect(fit.outside).toEqual({ cars: 0, arrows: 0 })
    expect(fit.overCar).toBe(0)
    expect(fit.gapsPx.filter((gap) => gap.now < gap.reference - 0.5)).toEqual([])
    expect(fit.neededPx).toBeLessThanOrEqual(fit.availablePx + 0.5)
    expect(fit.fits).toBe(true)
    expect(errors).toEqual([])
  })
}
