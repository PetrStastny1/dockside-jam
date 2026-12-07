import { expect, test, type Locator, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import { shellScaleFor } from '../src/ui/shellScale.ts'
import { dialog, FIRST_PORT, idle, openLevel, openWith, playerProfile } from './shell-helpers.ts'

// Runs only in the `webkit` project (E2E_WEBKIT=1): the features Safari handles differently from Chromium. CSS `zoom`
// of the title screen, the `mask` that tones the ramps, and `cqw` that sizes the labels of the buttons. Playwright's
// WebKit is the engine of Safari, not Safari on iOS (no touch UI, no iOS viewport, no safe-area insets).

const SCREENS = process.env.SCREENS ? 'docs/design/release' : null
const PROFILE = playerProfile(3, { settings: { language: 'cs', sound: true, music: true, vibration: true } })

interface Rect {
  x: number
  y: number
  width: number
  height: number
}

const rectOf = (locator: Locator) => locator.evaluate((element) => element.getBoundingClientRect().toJSON() as Rect)
const apart = (a: Rect, b: Rect) => a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y

async function shoot(page: Page, name: string) {
  if (!SCREENS) return
  mkdirSync(SCREENS, { recursive: true })
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => undefined))))
  await page.waitForTimeout(400)
  const { width, height } = page.viewportSize()!
  await page.screenshot({ path: `${SCREENS}/webkit-${name}-${width}x${height}.jpg`, type: 'jpeg', quality: 80 })
}

test.use({ reducedMotion: 'reduce' })

test('title screen: CSS zoom grows the card by the shell scale and keeps it inside the scene', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 })
  await openWith(page, PROFILE)
  const card = page.locator('main.home .home-actions')
  const at1920 = await rectOf(card)

  await page.setViewportSize({ width: 2560, height: 1440 })
  await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--shell-scale'))).toBe(String(shellScaleFor(2560, 1440)))
  const at2560 = await rectOf(card)
  const layout = await rectOf(page.locator('main.home .home-layout'))
  const picture = await rectOf(page.locator('main.home .home-picture'))

  const ratio = shellScaleFor(2560, 1440) / shellScaleFor(1920, 1080)
  expect(at2560.height / at1920.height).toBeGreaterThan(ratio * 0.95)
  expect(at2560.height / at1920.height).toBeLessThan(ratio * 1.05)
  expect(at2560.width / at1920.width).toBeGreaterThan(ratio * 0.95)
  expect(at2560.width / at1920.width).toBeLessThan(ratio * 1.05)
  expect(at2560.x, 'the card does not hang over the picture').toBeGreaterThanOrEqual(picture.x - 0.5)
  expect(at2560.x + at2560.width).toBeLessThanOrEqual(picture.x + picture.width + 0.5)
  expect(layout.x + layout.width).toBeLessThanOrEqual(2560 + 0.5)
  await shoot(page, 'home')
})

test('map: every port name is visible and apart from the others', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await openWith(page, PROFILE)
  await page.locator('main.home [data-action="map"]').click()
  const map = dialog(page, 'map')
  await expect(map.locator('.map-frame[data-labels="placed"]')).toBeVisible()
  const labels = map.locator('.map-label')
  await expect(labels).toHaveCount(campaign.length)
  const frame = await rectOf(map.locator('.map-frame'))
  const names: Rect[] = []
  for (const label of await labels.all()) {
    await expect(label).toBeVisible()
    const box = await rectOf(label)
    expect(box.width).toBeGreaterThan(0)
    expect(box.x).toBeGreaterThanOrEqual(frame.x - 0.5)
    expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width + 0.5)
    names.push(box)
  }
  names.forEach((name, index) => names.slice(index + 1).forEach((other, offset) => expect(apart(name, other), `labels ${index} and ${index + offset + 1}`).toBe(true)))
})

test('game screen: the ramp is toned through the mask, its arrows stay readable and the button labels fit on one line', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const errors = await openWith(page, PROFILE)
  await openLevel(page, FIRST_PORT, 3)
  await idle(page)

  const ship = page.locator('.ship-picture').first()
  const tint = ship.locator('.ramp-tint[data-blend="hue"]')
  await expect(tint).toHaveCSS('mix-blend-mode', 'color')
  // WebKit takes `mask` as `-webkit-mask-image`; without it the tone would cover the whole hull as a flat rectangle.
  const mask = await tint.evaluate((element) => {
    const style = getComputedStyle(element)
    return style.maskImage || style.webkitMaskImage
  })
  expect(mask).toContain('url(')
  expect((await rectOf(ship.locator('.hull-sprite'))).width).toBeGreaterThan(0)

  // The tone is on the ramp: the picture of the ship differs with and without it, and the toned ramp still shows the
  // chevrons and stripes of the sprite (its lightness varies) instead of one flat colour.
  const toned = await ship.screenshot()
  const detail = await ship.evaluate(async (_element, png) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob())
    const canvas = document.createElement('canvas')
    canvas.width = bitmap.width
    canvas.height = bitmap.height
    const context = canvas.getContext('2d')!
    context.drawImage(bitmap, 0, 0)
    const { width, height } = bitmap
    // The ramp is the lower middle of the picture (game.css `.ramp-tint` clip: 76.5 % down, 30.5 % in from the sides).
    const { data } = context.getImageData(Math.round(width * 0.31), Math.round(height * 0.77), Math.round(width * 0.38), Math.round(height * 0.2))
    const lightness: number[] = []
    for (let i = 0; i < data.length; i += 4) lightness.push((data[i] + data[i + 1] + data[i + 2]) / 3)
    const mean = lightness.reduce((sum, value) => sum + value, 0) / lightness.length
    const deviation = Math.sqrt(lightness.reduce((sum, value) => sum + (value - mean) ** 2, 0) / lightness.length)
    return { deviation }
  }, toned.toString('base64'))
  expect(detail.deviation, 'the ramp keeps its chevrons and stripes').toBeGreaterThan(8)
  await tint.evaluateAll((elements) => elements.forEach((element) => ((element as HTMLElement).style.display = 'none')))
  await ship.locator('.ramp-tint[data-blend="light"]').evaluate((element) => ((element as HTMLElement).style.display = 'none'))
  const plain = await ship.screenshot()
  expect(Buffer.compare(toned, plain), 'the tone changes the picture of the ramp').not.toBe(0)

  // `cqw` sizes the button labels: not zero, and every label is one line inside its button.
  const labels = page.locator('.tools .tool')
  expect(await labels.count()).toBeGreaterThanOrEqual(4)
  for (const tool of await labels.all()) {
    const { size, lines, fits } = await tool.evaluate((element) => {
      const label = element.querySelector<HTMLElement>('.tool-label')!
      const style = getComputedStyle(element)
      const text = label.getBoundingClientRect()
      return {
        size: parseFloat(style.fontSize),
        lines: text.height / (parseFloat(style.fontSize) * 1.3),
        fits: label.scrollWidth <= element.clientWidth + 1,
      }
    })
    expect(size).toBeGreaterThan(0)
    expect(lines, 'label wraps').toBeLessThan(1.6)
    expect(fits, 'label inside its button').toBe(true)
  }
  await shoot(page, 'game')
  expect(errors).toEqual([])
})
