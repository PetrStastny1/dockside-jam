import { expect, test, type Page } from '@playwright/test'
import { dialog, gameScreen, openWith, playerProfile, winLevel1 } from './shell-helpers.ts'

// Second round of the release visual fixes: the title picture as a cover, map targets, the result window on a
// low screen and what lies under the dimming of an open window.

const home = (page: Page) => page.locator('main.home')

for (const viewport of [
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
  { width: 1366, height: 768 },
  { width: 844, height: 390 },
  { width: 390, height: 844 },
]) {
  test(`the title picture covers the window at ${viewport.width} × ${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await openWith(page, playerProfile(3))
    const picture = home(page).locator('.home-picture')
    await expect(picture).toHaveJSProperty('complete', true)
    const box = (await picture.boundingBox())!
    // Add-on D: a cover, the surplus cut at the sides or the top and bottom, never a strip of the blurred continuation
    // up to 16:9. Only a wider window shows it, beside a picture of the width of a 16:9 one.
    expect(box.y).toBeLessThanOrEqual(0.5)
    expect(box.y + box.height).toBeGreaterThanOrEqual(viewport.height - 0.5)
    if (viewport.width <= viewport.height * (16 / 9) + 1) {
      expect(box.x).toBeLessThanOrEqual(0.5)
      expect(box.x + box.width).toBeGreaterThanOrEqual(viewport.width - 0.5)
    } else {
      await expect(home(page).locator('.home-fill')).toBeVisible()
    }
  })
}

for (const viewport of [
  { width: 390, height: 844 },
  { width: 844, height: 390 },
  { width: 1366, height: 768 },
]) {
  test(`every map point is at least 44 × 44 at ${viewport.width} × ${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await openWith(page, playerProfile(3))
    await home(page).getByRole('button', { name: 'Levels' }).click()
    const points = dialog(page, 'map').locator('.map-point')
    expect(await points.count()).toBeGreaterThan(1)
    for (const point of await points.all()) {
      const box = (await point.boundingBox())!
      expect(box.width).toBeGreaterThanOrEqual(44)
      expect(box.height).toBeGreaterThanOrEqual(44)
    }
  })
}

for (const viewport of [
  { width: 844, height: 390 },
  { width: 568, height: 320 },
]) {
  test(`the result window shows its stars unscrolled at ${viewport.width} × ${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await openWith(page, null)
    await home(page).getByRole('button', { name: 'Play' }).click()
    await winLevel1(page)
    const win = dialog(page, 'win')
    await expect(win.locator('.result-stars')).toBeInViewport({ ratio: 1 })
    expect(await win.locator('.window-body').evaluate((body) => body.scrollTop)).toBe(0)
  })
}

/** Mean red, green and blue of a PNG, decoded in the page. */
const colourOf = (page: Page, png: Buffer) =>
  page.evaluate(async (base64) => {
    const image = new Image()
    image.src = `data:image/png;base64,${base64}`
    await image.decode()
    const canvas = new OffscreenCanvas(image.width, image.height)
    const context = canvas.getContext('2d')!
    context.drawImage(image, 0, 0)
    const { data } = context.getImageData(0, 0, image.width, image.height)
    const sum = [0, 0, 0]
    for (let i = 0; i < data.length; i += 4) for (let c = 0; c < 3; c++) sum[c] += data[i + c]
    return sum.map((value) => Math.round(value / (data.length / 4)))
  }, png.toString('base64'))

test('the controls under an open result window lie under its dimming', async ({ page }) => {
  await openWith(page, null)
  await home(page).getByRole('button', { name: 'Play' }).click()
  await expect(gameScreen(page)).toBeVisible()
  // A control may lie under the window itself: the first of these the window does not cover is measured.
  const controls = await Promise.all(
    ['More', 'Pause'].map(async (name) => {
      const box = (await gameScreen(page).getByRole('button', { name, exact: true }).boundingBox())!
      const clip = { x: box.x, y: box.y, width: box.width, height: box.height }
      return { clip, before: await colourOf(page, await page.screenshot({ clip })) }
    }),
  )
  await winLevel1(page)
  await expect(dialog(page, 'win')).toBeVisible()
  const covered = (await dialog(page, 'win').locator('.window-frame').boundingBox())!
  const free = controls.find(
    ({ clip }) => !(covered.x < clip.x + clip.width && clip.x < covered.x + covered.width && covered.y < clip.y + clip.height && clip.y < covered.y + covered.height),
  )
  if (!free) throw new Error('every control lies under the window')
  const { clip, before } = free
  const after = await colourOf(page, await page.screenshot({ clip }))
  test.info().annotations.push({ type: 'rgb', description: `${before} -> ${after}` })
  // Under the dimming (84 % of rgb 8 24 31) every channel is darker; above it the button would keep its colour.
  for (let c = 0; c < 3; c++) expect(after[c]).toBeLessThan(before[c])
})
