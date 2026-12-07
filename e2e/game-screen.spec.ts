import { devices, expect, test, type Locator, type Page } from '@playwright/test'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import { campaignWins, dialog, LAST_PORT, LEVEL_1_WIN, LEVELS_PER_PORT, openLevel, openWith, playerProfile, savedProfile } from './shell-helpers.ts'

// Game screen (WP05), opened through the shell: home → Levels → port → level. `<portId>/<n>` opens level n with the
// campaign levels before it won and boosters in stock. Level 1 is won by the order from docs/game/PROTOTYPE.md:
// B, A, C, D, E, F are the car IDs 1, 0, 2, 3, 4, 5. The last level of the campaign has all ten colours.

const screen = (page: Page) => page.locator('section.game')
const car = (page: Page, carId: number) => page.locator(`.board .car[data-car="${carId}"]`)
const idle = (page: Page) => expect(screen(page)).toHaveAttribute('data-busy', 'false')

async function open(page: Page, route: string) {
  const [portId, level] = route.split('/')
  const levelNumber = Number(level)
  const campaignNumber = campaign.indexOf(portId) * LEVELS_PER_PORT + levelNumber
  const errors = await openWith(page, playerProfile(0, { levels: campaignWins(campaignNumber), boosters: { undo: 3, shuffle: 3, space: 3 } }))
  await openLevel(page, portId, levelNumber)
  return errors
}

async function winLevel1(page: Page, press: (target: Locator) => Promise<void>) {
  for (const carId of LEVEL_1_WIN) {
    await idle(page)
    await press(car(page, carId))
  }
  await expect(screen(page)).toHaveAttribute('data-phase', 'won')
  await expect(page.locator('.board .car')).toHaveCount(0)
}

test('level 1 is won with the mouse on desktop', async ({ page }) => {
  const errors = await open(page, 'rovinj/1')
  await expect(car(page, 1)).toHaveAttribute('aria-label', 'Car, Blue, arrow up, can leave')
  await expect(car(page, 0)).toHaveAttribute('aria-label', 'Car, Blue, arrow left, blocked')
  await winLevel1(page, (target) => target.click())
  expect(errors).toEqual([])
})

test('lesson 1 marks a free car for the ferry and dots its way to the edge', async ({ page }) => {
  await open(page, 'rovinj/1')
  await expect(car(page, 1)).toHaveAttribute('data-pulse', '')
  await car(page, 1).click()
  await idle(page)
  // Car 0 points left; its way crosses the now empty cell [0, 0].
  await expect(car(page, 0)).toHaveAttribute('data-pulse', '')
  await expect(page.locator('.path-dot')).toHaveCount(1)
  await expect(page.locator('.path-dot')).toHaveCSS('grid-column-start', '1')
})

test.describe('on a phone', () => {
  const { viewport, deviceScaleFactor, isMobile, hasTouch, userAgent } = devices['Pixel 7']
  test.use({ viewport, deviceScaleFactor, isMobile, hasTouch, userAgent })

  test('level 1 is won by touch', async ({ page }) => {
    await open(page, 'rovinj/1')
    await winLevel1(page, (target) => target.tap())
  })
})

test('level 1 is won with the keyboard', async ({ page }) => {
  await open(page, 'rovinj/1')
  await page.keyboard.press('Tab')
  await expect(page.locator('.pause-button')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(car(page, 0)).toBeFocused()
  // Car 0 is blocked by car 1 on its left; the left arrow key moves to the nearest car that way.
  await page.keyboard.press('ArrowLeft')
  await expect(car(page, 1)).toBeFocused()
  await expect(page.locator('.berth[data-berth="0"] .ramp')).toHaveAttribute('data-ready', '')
  for (const carId of LEVEL_1_WIN) {
    await idle(page)
    await expect(car(page, carId)).toBeFocused()
    await page.keyboard.press(carId === 1 ? 'Enter' : 'Space')
  }
  await expect(screen(page)).toHaveAttribute('data-phase', 'won')
})

test('level 2 marks the left ferry as first when both are blue', async ({ page }) => {
  await open(page, 'rovinj/2')
  const left = page.locator('.berth[data-berth="0"]')
  const right = page.locator('.berth[data-berth="1"]')
  await expect(left.locator('.ferry-badge')).toHaveText('Priority')
  await expect(right.locator('.ferry-badge')).toHaveText('Then')
  await expect(page.locator('.tip')).toHaveText('Left ferry first')
  // No berth labels or next-ferry cards: the berth names are for screen readers, the next ferry is a small ship icon.
  await expect(left).toHaveAttribute('aria-label', '1 · Left')
  await expect(right).toHaveAttribute('aria-label', '2 · Right')
  await expect(page.locator('.berth-label, .next-card')).toHaveCount(0)
  await expect(page.locator('.berths')).not.toContainText('Next')
  await expect(left.locator('.next-ferry')).toHaveAttribute('aria-label', 'Next ferry: Yellow, 2 places')
  await expect(right.locator('.next-ferry')).toHaveAttribute('aria-label', 'Next ferry: Red, 1 place')
  await expect(left.locator('.next-ferry .symbol')).toBeVisible()
})

test('the last ferry of a berth shows no next ferry', async ({ page }) => {
  await open(page, 'rovinj/1')
  // The right berth runs Yellow, Orange: once yellow car 2 has left with its ferry, Orange is the last one.
  for (const carId of [1, 0, 2]) {
    await idle(page)
    await car(page, carId).click()
  }
  await idle(page)
  await expect(page.locator('.berth[data-berth="1"] .next-ferry')).toBeHidden()
  await expect(page.locator('.berth[data-berth="0"] .next-ferry')).toHaveAttribute('aria-label', 'Next ferry: Green, 1 place')
  await expect(page.locator('.berths')).not.toContainText('No more ferries')
})

test('vehicles are drawn from the sheet of their arrow, never turned; east is the west sprite mirrored', async ({ page }) => {
  await open(page, 'rovinj/1')
  // Level 1 of docs/game/PROTOTYPE.md: blue car 1 points up, blue car 0 left, red car 3 right, green car 4 down.
  const sprite = (carId: number) => car(page, carId).locator('img.vehicle-sprite')
  await expect(sprite(1)).toHaveAttribute('src', /car-up-b\.webp/)
  await expect(sprite(0)).toHaveAttribute('src', /car-left-b\.webp/)
  await expect(sprite(3)).toHaveAttribute('src', /car-left-r\.webp/)
  await expect(sprite(4)).toHaveAttribute('src', /car-down-g\.webp/)
  await expect(car(page, 3)).toHaveAttribute('data-dir', 'E')
  for (const carId of [0, 1, 4]) await expect(sprite(carId)).not.toHaveAttribute('data-mirrored')
  await expect(sprite(3)).toHaveAttribute('data-mirrored', '')
  expect(await sprite(3).evaluate((element) => getComputedStyle(element).transform)).toBe('matrix(-1, 0, 0, 1, 0, 0)')
  for (const carId of [0, 1, 3, 4]) {
    const turned = await car(page, carId).locator('.car-body').evaluate((element) => getComputedStyle(element).transform)
    expect(turned, `car ${carId} is not turned`).toBe('none')
  }
  // The arrow, the colour symbol and the other marks are drawn over the sprite.
  await expect(car(page, 1).locator('.patch .symbol')).toBeVisible()
  await expect(car(page, 1).locator('.car-arrow')).toBeVisible()
  await expect(car(page, 0).locator('.car-arrow')).toHaveCSS('transform', /^matrix\([-e0-9.]+, -1, 1, [-e0-9.]+, 0, 0\)$/)

  // Car 0 drives left out of the grid and keeps its picture on the way; in the queue it faces the ferries.
  await car(page, 1).click()
  await idle(page)
  await page.evaluate(() => {
    const seen: string[] = []
    Object.assign(window, { sprites: seen })
    const record = () => {
      const src = document.querySelector('.car[data-car="0"] img.vehicle-sprite')?.getAttribute('src') ?? ''
      if (seen.at(-1) !== src) seen.push(src)
      if (document.querySelector('section.game')?.getAttribute('data-busy') !== 'false' || seen.length < 2) requestAnimationFrame(record)
    }
    requestAnimationFrame(record)
  })
  await car(page, 0).click()
  await expect(page.locator('.queue .car[data-car="0"]')).toHaveCount(1)
  await idle(page)
  const seen = await page.evaluate(() => (window as unknown as { sprites: string[] }).sprites)
  expect(seen.map((src) => /car-(\w+)-b/.exec(src)?.[1])).toEqual(['left', 'up'])
})

test('a ferry: the hull sprite of the skin, its grey ramp toned in its colour, a place per capacity, loaded cars from behind', async ({ page }) => {
  await open(page, 'rovinj/1')
  const left = page.locator('.berth[data-berth="0"]')
  const right = page.locator('.berth[data-berth="1"]')
  // The default skin has hull 1; blue ferry of 2 places left, yellow of 1 place right.
  await expect(left.locator('.ship-picture img.hull-sprite')).toHaveAttribute('src', /ferry-1\.webp/)
  await expect(left.locator('.ferry-skin')).toBeVisible()
  const color = (name: string) => page.evaluate((token) => {
    const probe = document.createElement('span')
    probe.style.color = `var(${token})`
    document.body.append(probe)
    const value = getComputedStyle(probe).color
    probe.remove()
    return value
  }, name)
  // The ramp of the sprite is toned, not covered: the tone is masked by the sprite, cut to the ramp and blended, and
  // nothing over the ramp has a fill of its own.
  for (const [berth, token] of [[left, '--car-b'], [right, '--car-y']] as const) {
    // A hue layer and a lightness layer, both keeping the chevrons, stripes and shadow of the sprite.
    for (const [blend, mode] of [['hue', 'color'], ['light', 'soft-light']]) {
      const tint = berth.locator(`.ship-picture .ramp-tint[data-blend="${blend}"]`)
      await expect(tint).toHaveCSS('background-color', await color(token))
      await expect(tint).toHaveCSS('mix-blend-mode', mode)
      await expect(tint).toHaveCSS('mask-image', /ferry-1\.webp/)
      await expect(tint).toHaveCSS('clip-path', /inset/)
    }
    await expect(berth.locator('.ramp')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  }
  await expect(left.locator('.ferry-info .patch[data-color="B"]')).toBeVisible()
  // The next ferry on the left (red) is the same hull, small, with its ramp in its colour.
  await expect(left.locator('.next-ferry img.hull-sprite')).toHaveAttribute('src', /ferry-1\.webp/)
  await expect(left.locator('.next-ferry .ramp-tint').first()).toHaveCSS('background-color', await color('--car-r'))
  await expect(left.locator('.deck-unit')).toHaveCount(2)
  await expect(right.locator('.deck-unit')).toHaveCount(1)
  await expect(left.locator('.deck-unit[data-filled]')).toHaveCount(0)
  // The ramp lies on the sprite, inside the ferry, and reaches the quay edge.
  const inside = await left.evaluate((berth) => {
    const ship = berth.querySelector('.ship-wrap')!.getBoundingClientRect()
    const ramp = berth.querySelector('.ramp')!.getBoundingClientRect()
    return ramp.left >= ship.left && ramp.right <= ship.right && ramp.top >= ship.top && Math.abs(ramp.bottom - ship.bottom) < 0.5
  })
  expect(inside).toBe(true)
  // Empty places are painted outlines in the size of a car (taller than wide), not small squares.
  const outline = await left.locator('.deck-unit').first().evaluate((unit) => {
    const style = getComputedStyle(unit, '::before')
    const box = unit.getBoundingClientRect()
    return { width: box.width - 2 * Number.parseFloat(style.left), height: box.height - 2 * Number.parseFloat(style.top), border: style.borderTopColor }
  })
  expect(outline.height / outline.width).toBeGreaterThan(1.1)
  expect(outline.border).toBe(await color('--paint-line'))
  await car(page, 1).click()
  await idle(page)
  await expect(left.locator('.deck-unit[data-filled] img.deck-sprite')).toHaveCount(1)
  await expect(left.locator('.deck-unit[data-filled] img.deck-sprite')).toHaveAttribute('src', /car-up-b\.webp/)
  await expect(left.locator('.deck-unit')).toHaveCount(2)
})

test('a van covers its two cells on the grid and two places in the queue', async ({ page }) => {
  await open(page, 'split/4')
  // Green van 2 points up from [1, 0], its tail on [1, 1]; it can leave at once and waits in the queue.
  const van = car(page, 2)
  await expect(van).toHaveCSS('grid-row-start', '1')
  await expect(van).toHaveCSS('grid-row-end', 'span 2')
  await expect(van).toHaveCSS('grid-column-start', '2')
  await expect(van.locator('img.vehicle-sprite')).toHaveAttribute('src', /van-up-g\.webp/)
  await expect(van.locator('.car-double')).toHaveText('×2')
  const [lot, box] = await Promise.all([page.locator('.board .lot').first().boundingBox(), van.boundingBox()])
  if (!lot || !box) throw new Error('missing box')
  expect(box.height).toBeGreaterThan(2 * lot.height)
  expect(box.width).toBeCloseTo(lot.width, 0)
  const picture = await van.locator('img.vehicle-sprite').boundingBox()
  expect(picture && picture.height, 'the van is drawn across both cells').toBeGreaterThan(1.5 * lot.height)
  // The arrow stands on the head cell, the upper one.
  const arrow = await van.locator('.arrow-shape').boundingBox()
  expect(arrow && arrow.y + arrow.height / 2).toBeLessThan(box.y + lot.height)
  await van.click()
  await idle(page)
  const waiting = page.locator('.queue .car[data-car="2"]')
  await expect(waiting).toHaveCSS('grid-column-end', 'span 2')
  await expect(waiting.locator('img.vehicle-sprite')).toHaveAttribute('src', /van-left-g\.webp/)
  await expect(page.locator('.queue-free')).toHaveText('3 free places')
  const [slot, parked] = await Promise.all([page.locator('.queue .slot').first().boundingBox(), waiting.boundingBox()])
  expect(parked && slot && parked.width).toBeGreaterThan(2 * (slot?.width ?? 0))
})

/** Spread of lightness inside the ramp of a ferry as shown: the 90th minus the 10th percentile, from 0 to 1. */
async function rampContrast(page: Page, berth: Locator) {
  const ramp = await berth.locator('.ramp').boundingBox()
  if (!ramp) throw new Error('missing ramp')
  // The middle of the ramp between its striped edges, under the ferry information on its top edge.
  const clip = { x: ramp.x + ramp.width * 0.15, y: ramp.y + ramp.height * 0.35, width: ramp.width * 0.7, height: ramp.height * 0.6 }
  const png = (await page.screenshot({ clip })).toString('base64')
  return page.evaluate(async (data) => {
    const image = new Image()
    image.src = `data:image/png;base64,${data}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d')!
    context.drawImage(image, 0, 0)
    const pixels = context.getImageData(0, 0, image.width, image.height).data
    const light: number[] = []
    for (let index = 0; index < pixels.length; index += 4) light.push((0.2126 * pixels[index] + 0.7152 * pixels[index + 1] + 0.0722 * pixels[index + 2]) / 255)
    light.sort((a, b) => a - b)
    return light[Math.floor(light.length * 0.9)] - light[Math.floor(light.length * 0.1)]
  }, png)
}

test('the toned ramp keeps its chevrons in view for white, light and black cars', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 })
  await open(page, 'rovinj/1')
  const ship = page.locator('.berth[data-berth="0"] .ship')
  const spread: Record<string, number> = {}
  // The ferry of each colour is drawn the same way; only the colour of its cars (`--patch`) changes.
  for (const token of ['--car-w', '--car-y', '--car-p', '--car-k', '--car-b']) {
    await ship.evaluate((element, value) => element.style.setProperty('--patch', `var(${value})`), token)
    spread[token] = await rampContrast(page, page.locator('.berth[data-berth="0"]'))
  }
  // A plain overlay tone left about 0.05 for white and 0.16 for yellow: the chevrons all but gone.
  for (const [token, value] of Object.entries(spread)) expect(value, `${token}: ${JSON.stringify(spread)}`).toBeGreaterThan(0.2)
})

test('a van on the deck is one sprite in a place of two cells, not two small cars', async ({ page }) => {
  await open(page, 'split/5')
  // Car 8 is a van whose colour matches a ferry of 3 or 4 places, so it boards at once and the ferry stays.
  await car(page, 8).click()
  await idle(page)
  const wide = page.locator('.deck-unit[data-span="2"]')
  await expect(wide).toHaveCount(1)
  await expect(wide.locator('img.deck-sprite')).toHaveAttribute('src', /(van|bus|truck)-up-\w\.webp/)
  const [unit, lot] = await Promise.all([wide.boundingBox(), page.locator('.board .lot').first().boundingBox()])
  if (!unit || !lot) throw new Error('missing box')
  expect(unit.width, 'one cell wide').toBeCloseTo(lot.width, 0)
  expect(unit.height, 'two cells and their gap high').toBeGreaterThan(2 * lot.height)
  // The places it covers are not drawn once more as single cars.
  await expect(page.locator('.deck-unit[data-filled]:not([data-span])')).toHaveCount(0)
  // Undo takes the van off the deck again, and the next boarding still finds its places.
  await page.getByRole('button', { name: /^Undo/ }).click()
  await idle(page)
  await expect(page.locator('.deck-unit[data-filled]')).toHaveCount(0)
})

test('a refused exit outlines the first obstacle and changes nothing', async ({ page }) => {
  await open(page, 'rovinj/2')
  // Car 1 points left and car 0 stands in its way.
  await page.evaluate(() => {
    const seen: string[] = []
    Object.assign(window, { obstacles: seen })
    new MutationObserver((records) => {
      for (const record of records) {
        const element = record.target as HTMLElement
        if (element.hasAttribute('data-obstacle')) seen.push(element.dataset.car ?? element.className)
      }
    }).observe(document.body, { subtree: true, attributeFilter: ['data-obstacle'] })
  })
  await car(page, 1).click()
  await expect.poll(() => page.evaluate(() => (window as unknown as { obstacles: string[] }).obstacles)).toEqual(['0'])
  await expect(car(page, 0)).not.toHaveAttribute('data-obstacle')
  await expect(page.locator('.queue-free')).toHaveText('5 free places')
  await expect(page.locator('.board .car')).toHaveCount(8)
})

test('Undo, Shuffle and +1 space come back from the caller as commands', async ({ page }) => {
  const errors = await open(page, 'rovinj/2')
  const undoButton = page.getByRole('button', { name: /^Undo/ })
  await expect(undoButton).toBeDisabled()
  await car(page, 0).click()
  await idle(page)
  await expect(page.locator('.queue .car[data-car="0"]')).toHaveCount(1)
  await undoButton.click()
  await idle(page)
  await expect(car(page, 0)).toHaveCSS('grid-column-start', '1')
  await expect(page.locator('.queue-free')).toHaveText('5 free places')

  const layout = () => page.locator('.board .car').evaluateAll((cars) => cars.map((element) => `${element.dataset.car}@${(element as HTMLElement).style.gridArea}`).sort())
  const before = await layout()
  await page.getByRole('button', { name: /^Shuffle/ }).click()
  await expect.poll(layout).not.toEqual(before)
  await idle(page)

  await page.getByRole('button', { name: /^\+1 space/ }).click()
  await idle(page)
  await expect(page.locator('.queue-free')).toHaveText('6 free places')
  await expect(page.getByRole('button', { name: /^\+1 space/ })).toBeDisabled()
  expect(errors).toEqual([])
})

test('the Schedule lists both berths and closes back to the game', async ({ page }) => {
  await open(page, 'rovinj/2')
  await page.getByRole('button', { name: 'Schedule' }).click()
  const dialog = page.getByRole('dialog', { name: 'Schedule' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('heading', { name: '1 · Left' })).toBeVisible()
  await expect(dialog.getByRole('heading', { name: '2 · Right' })).toBeVisible()
  await expect(dialog.locator('[data-berth="0"] li')).toHaveText([/Blue2 placesNow/, /Yellow2 places/, /Green1 place/])
  await expect(dialog.locator('[data-berth="1"] li')).toHaveText([/Blue1 placeNow/, /Red1 place/, /Orange1 place/])
  // The priority marks over the ferries are one word each; the Schedule explains them.
  await expect(dialog.locator('.schedule-priority')).toHaveText(
    'Priority and Then: when both ferries take the same colour, a car boards the left ferry first if it fits there. Otherwise it boards the right one if it fits there.',
  )
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('button', { name: 'Schedule' })).toBeFocused()
  await expect(screen(page)).not.toHaveAttribute('data-paused')
})

test('pausing stops a move half way and resuming finishes it', async ({ page }) => {
  await open(page, 'rovinj/1')
  await car(page, 1).click()
  await page.keyboard.press('Escape')
  await expect(screen(page)).toHaveAttribute('data-paused', 'true')
  const playing = () => page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === 'running').length)
  expect(await playing()).toBe(0)
  await page.waitForTimeout(600)
  await expect(screen(page)).toHaveAttribute('data-busy', 'true')
  await page.keyboard.press('Enter')
  await idle(page)
  await expect(page.locator('.berth[data-berth="0"] .ferry-info .occupancy')).toHaveText('1/2')
})

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('a move settles at once', async ({ page }) => {
    await open(page, 'rovinj/1')
    await car(page, 1).click()
    await expect(screen(page)).toHaveAttribute('data-busy', 'false', { timeout: 300 })
    await expect(page.locator('.berth[data-berth="0"] .ferry-info .occupancy')).toHaveText('1/2')
  })
})

/**
 * Low landscape windows whose cells stay below 44 px even with the widened tap area (docs/decisions/LOG.md, v1.2 Q1):
 * their sizes are measured and reported, not held to 44 px.
 */
const LOW_WINDOWS = ['844x390', '640x360', '568x320']

/** Cell size, and the side of a car's tap area: its cell widened by the reach of layout.ts `tapReach`. */
async function tapArea(page: Page, target: Locator) {
  const cell = Number.parseFloat(await screen(page).evaluate((game) => getComputedStyle(game).getPropertyValue('--cell')))
  const box = await target.boundingBox()
  if (!box) throw new Error('missing car')
  const reach = Math.min(4 + cell / 2, Math.max(0, (44 - cell) / 2))
  return { cell, side: Math.min(box.width, box.height) + 2 * reach }
}

const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 568, height: 320 },
  { width: 640, height: 360 },
  { width: 836, height: 470 },
  { width: 1031, height: 580 },
  { width: 1440, height: 900 },
]

for (const viewport of VIEWPORTS) {
  for (const route of ['rovinj/2', `${LAST_PORT}/${LEVELS_PER_PORT}`]) {
    test(`${viewport.width} × ${viewport.height} ${route}: the ferries in view, nothing overlaps, targets of 44 px`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await open(page, route)
      if (route === 'rovinj/2') await expect(page.locator('.tip'), 'the tip is checked for overlaps').toBeVisible()
      // The ferries are in view, and the page never scrolls: the picture is as tall as the window.
      for (const berth of [0, 1]) {
        for (const part of ['.ship-wrap', '.ferry-info', '.ramp']) {
          await expect(page.locator(`.berth[data-berth="${berth}"] ${part}`)).toBeInViewport({ ratio: 1 })
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(viewport.height)
      const boxes = await page.evaluate(() =>
        ['.topbar > *', '.berths', '.queue', '.board', '.tools', '.next-ferry:not([hidden])', '.ship-wrap']
          .flatMap((selector) => [...document.querySelectorAll(selector)].map((element) => ({ selector, element })))
          .map(({ selector, element }) => {
            const rect = element.getBoundingClientRect()
            const berth = element.closest<HTMLElement>('.berth')?.dataset.berth
            return { selector, berth, inBerths: !!element.closest('.berths') && selector !== '.berths', top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right }
          }),
      )
      for (const [index, a] of boxes.entries()) {
        for (const b of boxes.slice(index + 1)) {
          // Parts of the sea zone lie inside it; among themselves they must not overlap.
          if (a.inBerths !== b.inBerths && (a.selector === '.berths' || b.selector === '.berths')) continue
          const covered = Math.min(a.right, b.right) - Math.max(a.left, b.left)
          // The next ferry peeks out from behind its own ferry: at most 40 % of it is hidden.
          if (a.berth === b.berth && [a.selector, b.selector].sort().join() === '.next-ferry:not([hidden]),.ship-wrap') {
            const next = a.selector === '.ship-wrap' ? b : a
            expect(covered / (next.right - next.left), `berth ${a.berth}: the next ferry shows`).toBeLessThanOrEqual(0.4)
            continue
          }
          const overlap = a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5
          expect(overlap, `${a.selector} overlaps ${b.selector}`).toBe(false)
        }
      }
      const contained = await page.evaluate(() => {
        const inside = (inner: string, outer: string, scope: ParentNode = document) => {
          const a = scope.querySelector(inner)?.getBoundingClientRect()
          const b = scope.querySelector(outer)?.getBoundingClientRect()
          return !!a && !!b && a.left >= b.left - 0.5 && a.right <= b.right + 0.5 && a.top >= b.top - 0.5 && a.bottom <= b.bottom + 0.5
        }
        // The ramp is part of the ferry sprite, so it lies on its own ferry rather than beside it.
        const ramps = [...document.querySelectorAll('.berth')].every((berth) => inside('.ramp', '.ship-wrap', berth))
        return { slots: inside('.queue-slots', '.queue'), board: inside('.board', '.board-area'), ramps }
      })
      expect(contained, 'the waiting places and the grid stay inside their zones, the ramps on their ferries').toEqual({ slots: true, board: true, ramps: true })
      const widest = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(widest).toBeLessThanOrEqual(viewport.width)
      for (const target of await page.locator('.tool, .topbar .icon-button').all()) {
        await expect(target).toBeInViewport({ ratio: 0.99 })
        const box = await target.boundingBox()
        expect(box?.width).toBeGreaterThanOrEqual(44)
        expect(box?.height).toBeGreaterThanOrEqual(44)
      }
      // Cars: the tap area reaches 44 px except on the low windows, where it is measured.
      for (const target of await page.locator('.board .car').all()) {
        await expect(target).toBeInViewport({ ratio: 0.99 })
        const { side } = await tapArea(page, target)
        if (!LOW_WINDOWS.includes(`${viewport.width}x${viewport.height}`)) expect(side).toBeGreaterThanOrEqual(44)
      }
    })
  }
}

test('an open window leaves no tip or priority mark standing over the dimmed game', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, 'rovinj/2')
  await expect(page.locator('.tip')).toBeVisible()
  await page.locator('[data-tool="schedule"]').click()
  await expect(page.locator('dialog.schedule')).toBeVisible()
  await expect(page.locator('.tip')).toBeHidden()
  await expect(page.locator('.ferry-badge').first()).toBeHidden()
  const dim = await page.evaluate(() => getComputedStyle(document.querySelector('dialog.schedule')!, '::backdrop').backgroundColor)
  expect(dim).toBe('rgba(8, 24, 31, 0.84)')
})

for (const viewport of [
  { width: 2560, height: 1440 },
  { width: 1920, height: 1080 },
  { width: 1366, height: 768 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
  { width: 320, height: 568 },
  { width: 640, height: 360 },
]) {
  test(`${viewport.width} × ${viewport.height}: priority marks and the tip stand apart from both ferries, marks on one line, booster labels fit one line`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await open(page, 'rovinj/2')
    await expect(page.locator('.tip')).toHaveText('Left ferry first')
    // Short marks on every window, never with the explanation.
    await expect(page.locator('.ferry-badge')).toHaveText(['Priority', 'Then'])
    // Every part of both ferries: the visible hull with its deck and ramp, the ferry info and the next ferry.
    const ferries = [0, 1].flatMap((berth) => ['.ship-wrap', '.deck', '.ramp', '.ferry-info', '.next-ferry'].map((part) => `.berth[data-berth="${berth}"] ${part}`))
    const labels = ['.berth[data-berth="0"] .ferry-badge', '.berth[data-berth="1"] .ferry-badge', '.tip']
    // On a low window the tip stands above the boosters beside the column, apart from them too.
    const buttons = ['undo', 'shuffle', 'space', 'schedule'].map((tool) => `[data-tool="${tool}"]`)
    for (const [index, label] of labels.entries()) {
      const box = await page.locator(label).boundingBox()
      expect(box, `${label} is shown`).not.toBeNull()
      if (!box) continue
      if (label !== '.tip') {
        const lines = await page.locator(label).evaluate((element) => [...element.children].every((part) => part.getClientRects().length === 1))
        expect(lines && box.height < 2 * 14 * 1.2 * Math.max(1, viewport.height / 900) + 1, `${label} is one line`).toBe(true)
      }
      for (const part of [...ferries, ...buttons, ...labels.slice(index + 1)]) {
        const other = await page.locator(part).boundingBox()
        if (!other) continue
        const overlap = box.x < other.x + other.width && other.x < box.x + box.width && box.y < other.y + other.height && other.y < box.y + box.height
        expect(overlap, `${label} overlaps ${part}`).toBe(false)
      }
    }
    const labelsFit = await page.evaluate(() =>
      [...document.querySelectorAll('.tool')].every((tool) => {
        const label = tool.querySelector('.tool-label')
        if (!label) return false
        const box = label.getBoundingClientRect()
        const button = tool.getBoundingClientRect()
        return label.getClientRects().length === 1 && box.left >= button.left && box.right <= button.right
      }),
    )
    expect(labelsFit, 'every booster label is one line inside its button').toBe(true)
  })
}

const rect = (page: Page, selector: string) => page.locator(selector).first().evaluate((element) => element.getBoundingClientRect().toJSON() as DOMRect)
const cellOf = async (page: Page) => Number.parseFloat(await screen(page).evaluate((game) => getComputedStyle(game).getPropertyValue('--cell')))

/** The sea of the portrait picture (docs/art/PROMPTY.md) in fractions of it: x0, x1, y0, y1; the quay edge is y1. */
const SEA = [0.05, 0.95, 0.07, 0.4]

for (const viewport of [
  { width: 2560, height: 1440 },
  { width: 1920, height: 1080 },
  { width: 1366, height: 768 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
]) {
  test(`${viewport.width} × ${viewport.height}: one column in the middle on the whole portrait picture, top bar, ferries, waiting row, parking and boosters from the top`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await open(page, 'rovinj/12')
    // The picture is the portrait one, at the window height: never cut at the top; it moves down with the ferries
    // when the block of the game leaves room above them (BRIEF v1.3), and then only paving goes out of view below.
    const backdrop = await rect(page, '.backdrop')
    expect(backdrop.top, 'nothing cut at the top').toBeGreaterThanOrEqual(0)
    expect(backdrop.height).toBeCloseTo(viewport.height, 0)
    expect(backdrop.width / backdrop.height).toBeCloseTo(1024 / 1536, 3)
    expect(backdrop.left + backdrop.right, 'centred').toBeCloseTo(viewport.width, 0)
    await expect(page.locator('.backdrop svg')).toHaveAttribute('data-orientation', 'portrait')
    // The game asks only for the portrait picture of the port.
    const pictures = await screen(page).evaluate((game) => [...game.querySelectorAll('image')].map((image) => image.getAttribute('href') ?? ''))
    expect(pictures.length).toBeGreaterThan(0)
    expect(pictures.every((href) => /bg-portrait/.test(href)), 'no landscape picture in the game').toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(viewport.height)
    if (backdrop.width < viewport.width || backdrop.top > 0) {
      expect(await rect(page, '.backdrop-fill')).toMatchObject({ left: 0, top: 0, width: viewport.width, height: viewport.height })
      await expect(page.locator('.backdrop-fill svg')).toHaveCSS('filter', /blur/)
    } else {
      await expect(page.locator('.backdrop-fill')).toBeHidden()
    }

    const column = { left: Math.max(backdrop.left, 0), right: Math.min(backdrop.right, viewport.width) }
    const middle = viewport.width / 2
    const low = LOW_WINDOWS.includes(`${viewport.width}x${viewport.height}`)
    const parts = await Promise.all(['.berths', '.queue', '.board', '.tools'].map((selector) => rect(page, selector)))
    const [berths, queue, board, tools] = parts
    expect(berths.bottom, 'ferries above the waiting row').toBeLessThanOrEqual(queue.top + 0.5)
    expect(queue.bottom, 'waiting row above the parking').toBeLessThanOrEqual(board.top + 0.5)
    for (const part of [berths, queue, board]) {
      expect(part.left).toBeGreaterThanOrEqual(column.left - 0.5)
      expect(part.right).toBeLessThanOrEqual(column.right + 0.5)
      expect(Math.abs(part.left + part.right - 2 * middle), 'in the middle').toBeLessThan(1)
    }
    if (low) {
      // Only when the boosters do not fit under the parking do they stand beside the column.
      expect(tools.left).toBeGreaterThanOrEqual(board.right)
    } else {
      expect(board.bottom, 'parking above the boosters').toBeLessThanOrEqual(tools.top + 0.5)
      expect(Math.abs(tools.left + tools.right - 2 * middle)).toBeLessThan(1)
      for (const part of await page.locator('.topbar > *').all()) {
        const box = await part.boundingBox()
        expect(box && box.x).toBeGreaterThanOrEqual(column.left - 0.5)
        expect(box && box.x + box.width).toBeLessThanOrEqual(column.right + 0.5)
        expect(box && box.y + box.height, 'the top bar above the ferries').toBeLessThanOrEqual(berths.top + 0.5)
      }
    }
    // The ferries lie on the sea of the picture, the ramps on its quay edge; under it, close one under another, the
    // band of the tip, the waiting row and the parking (a gap of 8 px), and the boosters at the bottom.
    const [x0, x1, y0, y1] = SEA
    expect(berths.left).toBeGreaterThanOrEqual(Math.max(backdrop.left + x0 * backdrop.width, 0) - 0.5)
    expect(berths.right).toBeLessThanOrEqual(Math.min(backdrop.left + x1 * backdrop.width, viewport.width) + 0.5)
    expect(berths.top).toBeGreaterThanOrEqual(backdrop.top + y0 * backdrop.height - 0.5)
    expect(berths.bottom).toBeCloseTo(backdrop.top + y1 * backdrop.height, 0)
    for (const berth of [0, 1]) expect((await rect(page, `.berth[data-berth="${berth}"] .ramp`)).bottom).toBeCloseTo(berths.bottom, 0)
    const [notes, area, slots] = await Promise.all([rect(page, '.sea-notes'), rect(page, '.board-area'), rect(page, '.queue-slots')])
    // The band of the tip lies under the quay edge, or on a low window left of the column across the quay edge.
    if (low) {
      expect(notes.right).toBeLessThanOrEqual(berths.left)
      expect(notes.top).toBeLessThan(berths.bottom)
      expect(notes.bottom).toBeGreaterThan(berths.bottom)
    } else {
      expect(notes.top).toBeCloseTo(berths.bottom, 0)
    }
    // The waiting row stands in the middle of its band, under the room for its label.
    const label = await rect(page, '.queue-free')
    const above = low ? berths.bottom : notes.bottom
    expect(label.top).toBeGreaterThanOrEqual(above - 0.5)
    expect(queue.top - above).toBeLessThanOrEqual(8 + label.height + 3 + 1)
    expect(area.top - queue.bottom).toBeGreaterThanOrEqual(8 - 0.5)
    expect(area.top - queue.bottom).toBeLessThanOrEqual(16)
    expect(area.left).toBeGreaterThanOrEqual(Math.max(backdrop.left + 0.04 * backdrop.width, 0) - 0.5)
    expect(area.right).toBeLessThanOrEqual(Math.min(backdrop.left + 0.96 * backdrop.width, viewport.width) + 0.5)
    expect(slots.bottom).toBeLessThanOrEqual(area.top)
    if (!low) {
      expect(area.bottom, 'the parking above the boosters').toBeLessThanOrEqual(tools.top + 0.5)
      expect(tools.top - area.bottom, 'the boosters right under the parking').toBeCloseTo(8, 0)
      expect(tools.bottom).toBeLessThanOrEqual(viewport.height - 8 + 0.5)
    }
    // The grid of the level is not stretched: square cells of the campaign scale, the grid in the middle of the parking.
    const cell = await cellOf(page)
    const lot = await rect(page, '.board .lot')
    expect(lot.width).toBeCloseTo(cell, 1)
    expect(lot.height).toBeCloseTo(cell, 1)
    expect(Math.abs(board.left + board.right - area.left - area.right)).toBeLessThan(1)
    expect(board.top - queue.bottom, 'the grid right under the waiting row').toBeLessThanOrEqual(8 + 4 + 13 + 1)
    // The label of the free places stands clear of every waiting place.
    const freeLabel = await rect(page, '.queue-free')
    for (const slot of await page.locator('.queue-slots .slot').all()) {
      const box = await slot.boundingBox()
      if (!box) throw new Error('missing slot')
      const overlap = freeLabel.left < box.x + box.width && box.x < freeLabel.right && freeLabel.top < box.y + box.height && box.y < freeLabel.bottom
      expect(overlap, 'the free places label over a waiting place').toBe(false)
    }
  })
}

for (const viewport of [
  { width: 1920, height: 1080 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
]) {
  test(`${viewport.width} × ${viewport.height}: the same cell for the 4 × 3 grid of level 3 and the 5 × 5 grid of copenhagen/15`, async ({ page, browser, baseURL }) => {
    await page.setViewportSize(viewport)
    await open(page, 'rovinj/3')
    expect(await screen(page).getAttribute('style')).toContain('--cols: 4; --rows: 3')
    const small = await cellOf(page)
    const smallLot = await rect(page, '.board .lot')
    // A fresh page for the other level, at the same window.
    const other = await browser.newPage({ viewport, baseURL })
    await open(other, 'copenhagen/15')
    expect(await screen(other).getAttribute('style')).toContain('--cols: 5; --rows: 5')
    expect(await cellOf(other)).toBe(small)
    const largeLot = await rect(other, '.board .lot')
    // Both grids stand right under the waiting row, at the same distance.
    const underQueue = async (target: Page) => (await rect(target, '.board')).top - (await rect(target, '.queue')).bottom
    expect(await underQueue(other)).toBeCloseTo(await underQueue(page), 0)
    // The largest grid of the campaign is at least 5 × 5, so this grid fits its parking at that scale.
    const [board, area] = await Promise.all([rect(other, '.board'), rect(other, '.board-area')])
    expect(board.top).toBeGreaterThanOrEqual(area.top - 0.5)
    expect(board.bottom).toBeLessThanOrEqual(area.bottom + 0.5)
    expect(board.left).toBeGreaterThanOrEqual(area.left - 0.5)
    expect(board.right).toBeLessThanOrEqual(area.right + 0.5)
    expect(largeLot.width).toBeCloseTo(smallLot.width, 1)
    expect(largeLot.height).toBeCloseTo(smallLot.height, 1)
  })
}

/** Gaps of the compact quay (BRIEF v1.3): top bar to the ferries, grid to the buttons, buttons to the window bottom. */
async function quayGaps(page: Page) {
  return page.evaluate(() => {
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
    const tools = [...document.querySelectorAll('.tool')].map((tool) => tool.getBoundingClientRect())
    return {
      above: box('.berths').top - box('.topbar').bottom,
      gridToButtons: Math.min(...tools.map((tool) => tool.top)) - box('.board').bottom,
      below: window.innerHeight - Math.max(...tools.map((tool) => tool.bottom)),
    }
  })
}

for (const viewport of [
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
]) {
  test(`${viewport.width} × ${viewport.height}: the buttons right under the grid of level 3 and of 5 × 5, the room left shared evenly above the ferries and below the buttons`, async ({ page, browser, baseURL }, testInfo) => {
    await page.setViewportSize(viewport)
    await open(page, 'rovinj/3')
    expect(await screen(page).getAttribute('style')).toContain('--cols: 4; --rows: 3')
    const other = await browser.newPage({ viewport, baseURL })
    await open(other, 'copenhagen/15')
    expect(await screen(other).getAttribute('style')).toContain('--cols: 5; --rows: 5')
    const small = await quayGaps(page)
    const large = await quayGaps(other)
    testInfo.annotations.push({ type: 'measured', description: `level 3 ${JSON.stringify(small)}, 5 × 5 ${JSON.stringify(large)}` })
    for (const gaps of [small, large]) {
      expect(gaps.gridToButtons, 'the buttons close under the grid').toBeGreaterThan(0)
      expect(gaps.gridToButtons, 'the buttons close under the grid').toBeLessThanOrEqual(24)
      expect(Math.abs(gaps.above - gaps.below), 'the same room above the ferries and below the buttons').toBeLessThanOrEqual(2)
      expect(gaps.above).toBeGreaterThan(0)
    }
    expect(large.gridToButtons).toBeCloseTo(small.gridToButtons, 0)
    // The smaller grid leaves more room, shared on both sides.
    expect(small.above).toBeGreaterThan(large.above)
  })
}

for (const viewport of [
  { width: 2560, height: 1440 },
  { width: 1920, height: 1080 },
  { width: 1366, height: 768 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
  { width: 320, height: 568 },
  { width: 640, height: 360 },
]) {
  test(`${viewport.width} × ${viewport.height}: the occupancy label covers neither the ramp nor the places on the deck`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await open(page, 'rovinj/2')
    for (const berth of [0, 1]) {
      const info = page.locator(`.berth[data-berth="${berth}"] .ferry-info`)
      await expect(info.locator('.occupancy')).toHaveText(/\d\/\d/)
      await expect(info).toBeInViewport({ ratio: 1 })
      const label = await info.boundingBox()
      if (!label) throw new Error('missing ferry label')
      for (const part of [`.berth[data-berth="${berth}"] .ramp`, `.berth[data-berth="${berth}"] .deck-unit`]) {
        for (const other of await page.locator(part).all()) {
          const box = await other.boundingBox()
          if (!box) throw new Error(`missing ${part}`)
          const overlap = label.x < box.x + box.width && box.x < label.x + label.width && label.y < box.y + box.height && box.y < label.y + label.height
          expect(overlap, `berth ${berth}: the label over ${part}`).toBe(false)
        }
      }
    }
  })
}

test('390 × 844: the places on the deck are painted thicker than the parking lines, at least 3 px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, 'rovinj/2')
  const lines = await page.evaluate(() => ({
    deck: Number.parseFloat(getComputedStyle(document.querySelector('.deck-unit')!, '::before').borderTopWidth),
    lot: Number.parseFloat(getComputedStyle(document.querySelector('.board .lot')!).outlineWidth),
  }))
  expect(lines.deck).toBeGreaterThanOrEqual(3)
  expect(lines.deck).toBeGreaterThan(lines.lot)
})

/** The drawn vehicle of an element: the box of its sprite picture as shown (object-fit contain). */
const pictureOf = (target: Locator) =>
  target.locator('img').first().evaluate((image: HTMLImageElement) => {
    const box = image.getBoundingClientRect()
    const scale = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight)
    const width = image.naturalWidth * scale
    const height = image.naturalHeight * scale
    return { left: box.left + (box.width - width) / 2, top: box.top + (box.height - height) / 2, width, height }
  })

for (const viewport of [
  { width: 1920, height: 1080 },
  { width: 390, height: 844 },
]) {
  test(`${viewport.width} × ${viewport.height}: a car is as large in the waiting row and on the deck as on the parking, and every vehicle stays inside its cells`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await open(page, 'rovinj/1')
    // Car 1 (blue, up) boards the blue left ferry at once; red car 3 waits in the queue, facing the ferries.
    const onGrid = await pictureOf(car(page, 1))
    const lot = await rect(page, '.board .lot')
    for (const target of await page.locator('.board .car').all()) {
      const box = await target.boundingBox()
      const picture = await pictureOf(target)
      if (!box) throw new Error('missing car')
      expect(picture.left, 'inside its cell').toBeGreaterThanOrEqual(box.x)
      expect(picture.top).toBeGreaterThanOrEqual(box.y)
      expect(picture.left + picture.width).toBeLessThanOrEqual(box.x + box.width)
      expect(picture.top + picture.height).toBeLessThanOrEqual(box.y + box.height)
      expect(Math.max(box.width, box.height), 'a car takes one cell').toBeLessThan(lot.width + 1)
    }
    await car(page, 3).click()
    await idle(page)
    const waiting = await pictureOf(page.locator('.queue .car[data-car="3"]'))
    expect(waiting.height).toBeCloseTo(onGrid.height, 0)
    expect(waiting.width).toBeCloseTo(onGrid.width, 0)
    await car(page, 1).click()
    await idle(page)
    const onDeck = await pictureOf(page.locator('.berth[data-berth="0"] .deck-unit[data-filled]'))
    expect(onDeck.height).toBeCloseTo(onGrid.height, 0)
    expect(onDeck.width).toBeCloseTo(onGrid.width, 0)
    // The ferry holds two rows of cells on its deck: it is about six cells tall, as in the reference picture, and at
    // most the top fifth of it (mast and top of the bridge) is cut by the sea.
    const ship = await rect(page, '.berth[data-berth="0"] .ship')
    const visible = await rect(page, '.berth[data-berth="0"] .ship-wrap')
    expect(ship.height / lot.height).toBeGreaterThan(5.5)
    expect(visible.height / ship.height).toBeGreaterThanOrEqual(0.8 - 0.01)
    expect(visible.bottom).toBeCloseTo(ship.bottom, 0)
  })
}

// Low landscape windows (docs/decisions/LOG.md, v1.2 Q1): the same column at the same scale, cells below 44 px with a
// tap area reaching into the neighbouring cells, the boosters of 44 px beside the column, nothing scrolls.
const LOW_VIEWPORTS = [
  { width: 844, height: 390 },
  { width: 667, height: 375 },
  { width: 640, height: 360 },
  { width: 568, height: 320 },
]

/** The whole grid, both ferries and every button in view without scrolling, and no part over another. */
async function expectLowWindowFits(page: Page, viewport: { width: number; height: number }) {
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(viewport.height)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width)
  await expect(page.locator('.board')).toBeInViewport({ ratio: 1 })
  const contained = await page.evaluate(() => {
    const board = document.querySelector('.board')!.getBoundingClientRect()
    const area = document.querySelector('.board-area')!.getBoundingClientRect()
    return board.left >= area.left - 0.5 && board.right <= area.right + 0.5 && board.top >= area.top - 0.5 && board.bottom <= area.bottom + 0.5
  })
  expect(contained, 'the grid stays inside the parking').toBe(true)
  for (const target of await page.locator('.board .lot, .board .car').all()) await expect(target).toBeInViewport({ ratio: 1 })
  for (const berth of [0, 1]) await expect(page.locator(`.berth[data-berth="${berth}"] .ship-wrap`)).toBeInViewport({ ratio: 1 })
  for (const target of await page.locator('.tool, .topbar .icon-button').all()) {
    await expect(target).toBeInViewport({ ratio: 1 })
    const box = await target.boundingBox()
    expect(box?.width).toBeGreaterThanOrEqual(44)
    expect(box?.height).toBeGreaterThanOrEqual(44)
  }
  const boxes = await page.evaluate(() =>
    ['.board', '.berth .ship-wrap', '.queue', '.tool', '.topbar > *'].flatMap((selector) =>
      [...document.querySelectorAll(selector)].map((element) => ({ selector, rect: element.getBoundingClientRect().toJSON() as DOMRect })),
    ),
  )
  for (const [index, a] of boxes.entries()) {
    for (const b of boxes.slice(index + 1)) {
      const overlap = a.rect.left < b.rect.right - 0.5 && b.rect.left < a.rect.right - 0.5 && a.rect.top < b.rect.bottom - 0.5 && b.rect.top < a.rect.bottom - 0.5
      expect(overlap, `${a.selector} overlaps ${b.selector}`).toBe(false)
    }
  }
}

for (const viewport of LOW_VIEWPORTS) {
  for (const [route, grid, lots] of [
    ['copenhagen/13', '--cols: 6; --rows: 4', 24],
    ['athinios/15', '--cols: 4; --rows: 6', 24],
  ] as const) {
    test(`${viewport.width} × ${viewport.height} ${route}: the whole grid, both ferries and every button without scrolling or overlap`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await open(page, route)
      expect(await screen(page).getAttribute('style')).toContain(grid)
      await expect(page.locator('.board .lot')).toHaveCount(lots)
      await expectLowWindowFits(page, viewport)
    })
  }
}

for (const viewport of LOW_VIEWPORTS) {
  test(`${viewport.width} × ${viewport.height}: the column at its scale, boosters beside it, a car taken by a tap beside it`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport)
    await open(page, 'rovinj/1')
    await expectLowWindowFits(page, viewport)
    // Car 1 stands in the top left cell; a tap just above it, on the kerb of the parking, still takes it.
    const target = car(page, 1)
    const { cell, side } = await tapArea(page, target)
    const box = await target.boundingBox()
    if (!box) throw new Error('missing car')
    testInfo.annotations.push({ type: 'measured', description: `cell ${cell} px, car tap area ${side} px` })
    await page.mouse.click(box.x + box.width / 2, box.y - (side - box.height) / 2 + 1)
    await expect(page.locator('.board .car[data-car="1"]')).toHaveCount(0)
    await idle(page)
    await expect(page.locator('.berth[data-berth="0"] .deck-unit[data-filled]')).toHaveCount(1)
  })
}

test('844 × 390 athinios/15: a tap at the outer edge of the tap area of a car in the top or bottom row takes that car', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await open(page, 'athinios/15')
  expect(await screen(page).getAttribute('style')).toContain('--cols: 4; --rows: 6')
  // Car 8 stands in the top row facing up, car 10 in the bottom row facing down: both leave the grid at once.
  for (const [carId, side] of [[8, 'top'], [10, 'bottom']] as const) {
    await idle(page)
    const target = car(page, carId)
    const box = await target.boundingBox()
    if (!box) throw new Error('missing car')
    const { side: reachSide } = await tapArea(page, target)
    const reach = (reachSide - Math.min(box.width, box.height)) / 2
    expect(reach, 'the cells are small enough to take taps around them').toBeGreaterThan(8)
    const y = side === 'top' ? box.y - reach + 1 : box.y + box.height + reach - 1
    await page.mouse.click(box.x + box.width / 2, y)
    await expect(car(page, carId), `car ${carId} taken by a tap ${reach - 1} px ${side === 'top' ? 'above' : 'below'} it`).toHaveCount(0)
  }
})

test('the coins in the top bar count up as soon as the result shows', async ({ page }) => {
  await openWith(page, playerProfile(0))
  await openLevel(page, 'rovinj', 1)
  const before = Number(await page.locator('.topbar .coin-count').textContent())
  await winLevel1(page, (target) => target.click())
  await expect(dialog(page, 'win')).toBeVisible()
  const coins = (await savedProfile(page)).coins
  expect(coins).toBeGreaterThan(before)
  await expect(page.locator('.topbar .coin-count')).toHaveText(String(coins))
  await expect(page.locator('.topbar .coins .visually-hidden')).toHaveText(`${coins} coins`)
  await expect(dialog(page, 'win'), 'still before the result window is closed').toBeVisible()
})
