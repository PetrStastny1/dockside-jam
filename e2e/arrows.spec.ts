import { expect, test } from '@playwright/test'
import { readdirSync, readFileSync } from 'node:fs'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import type { Level } from '../src/content/types.ts'
import { campaignWins, idle, LEVELS_PER_PORT, openLevel, openWith, playerProfile } from './shell-helpers.ts'
import { readScene } from './sketch-measure.ts'

// No painted arrow lies over a car (OK to sketch 6, point 1, as amended): per port its level with the largest grid
// and, among those, the fullest lane (most vehicles along one row or column), on a phone, a small phone and a desktop.

const levelsOf = (portId: string) =>
  readdirSync(`src/content/ports/${portId}/levels`)
    .filter((file) => /^\d+\.json$/.test(file))
    .map((file) => ({ level: Number.parseInt(file, 10), data: JSON.parse(readFileSync(`src/content/ports/${portId}/levels/${file}`, 'utf8')) as Level }))

const fullestLaneOf = ({ cars }: Level) => {
  const lanes = new Map<string, number>()
  for (const [x, y, dir] of cars) {
    const key = dir === 'E' || dir === 'W' ? `row ${y}` : `column ${x}`
    lanes.set(key, (lanes.get(key) ?? 0) + 1)
  }
  return Math.max(...lanes.values())
}

const crowdedLevels = campaign.map((portId) => {
  const [first] = levelsOf(portId).sort(
    (a, b) => b.data.grid[0] * b.data.grid[1] - a.data.grid[0] * a.data.grid[1] || fullestLaneOf(b.data) - fullestLaneOf(a.data) || a.level - b.level,
  )
  return { portId, level: first.level }
})

for (const viewport of [
  { width: 390, height: 844 },
  { width: 432, height: 768 },
  { width: 1920, height: 1080 },
]) {
  for (const { portId, level } of crowdedLevels) {
    test(`${viewport.width} × ${viewport.height} ${portId}/${level}: no painted arrow lies over a car`, async ({ page }) => {
      await page.setViewportSize(viewport)
      const number = campaign.indexOf(portId) * LEVELS_PER_PORT + level
      expect(await openWith(page, playerProfile(0, { levels: campaignWins(number) }))).toEqual([])
      await openLevel(page, portId, level)
      await idle(page)
      await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => undefined))))
      const scene = await readScene(page)
      expect(scene.arrows.length).toBeGreaterThan(0)
      const over = scene.arrows.filter((arrow) => arrow.overCar).map(({ car, kind, front, box }) => ({ car, kind, front, box }))
      expect(over, 'arrows over a car').toEqual([])
    })
  }
}
