import { devices, expect, test, type Locator, type Page } from '@playwright/test'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import ROVINJ_5 from '../src/content/ports/rovinj/levels/05.json' with { type: 'json' }
import type { Level } from '../src/content/types.ts'
import { createGame, legalExits } from '../src/game/logic/game.ts'
import { FERRY, HULL, LANE, parkingPlane, PLANE, planeFor, REFERENCE_PITCH } from '../src/game/render/layout.ts'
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

test('a round booster is the BUTTON-ROUND picture, the pressed picture while held (mouse or keyboard), greyed when used up', async ({ page }) => {
  await open(page, 'rovinj/1')
  const pictureOf = (tool: string) => page.locator(`.tools [data-tool="${tool}"]`).evaluate((button) => getComputedStyle(button).backgroundImage)
  const more = page.locator('.tools [data-tool="more"]')
  expect(await pictureOf('more')).toMatch(/round\.webp/)
  const box = (await more.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  expect(await pictureOf('more')).toMatch(/round-pressed\.webp/)
  await page.mouse.up()
  expect(await pictureOf('more')).toMatch(/round\.webp/)
  await more.focus()
  await page.keyboard.down('Space')
  expect(await pictureOf('more')).toMatch(/round-pressed\.webp/)
  await page.keyboard.up('Space')
  expect(await pictureOf('more')).toMatch(/round\.webp/)
  // A booster not usable now (undo before the first move) keeps the picture, greyed.
  const undo = page.locator('.tools [data-tool="undo"]')
  await expect(undo).toBeDisabled()
  expect(await pictureOf('undo')).toMatch(/round\.webp/)
  await expect(undo).toHaveCSS('filter', /grayscale/)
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

test('level 2: no priority marks, next ferries or tip on the screen; a waiting car points to the Schedule, which explains priority', async ({ page }) => {
  await open(page, 'rovinj/2')
  const left = page.locator('.berth[data-berth="0"]')
  const right = page.locator('.berth[data-berth="1"]')
  // BRIEF v1.4 point 4: no side ferries, no "Priority/Then", no "N free places", no "0/1", no "Left ferry first".
  await expect(page.locator('.ferry-badge, .next-ferry')).toHaveCount(0)
  await expect(page.locator('.tip')).toBeHidden()
  const shown = await screen(page).evaluate((game) => {
    const copy = game.cloneNode(true) as HTMLElement
    for (const hidden of copy.querySelectorAll('.visually-hidden, [hidden], dialog')) hidden.remove()
    return copy.textContent ?? ''
  })
  for (const text of ['Priority', 'Then', 'free place', 'Left ferry first', 'Next ferry', '0/1']) expect(shown).not.toContain(text)
  // Screen readers still hear the berths, the ferries and the free places.
  await expect(left).toHaveAttribute('aria-label', '1 · Left')
  await expect(right).toHaveAttribute('aria-label', '2 · Right')
  await expect(left.locator('.ferry-info [role="img"]').first()).toHaveAttribute('aria-label', 'Blue ferry, 0 of 2 places taken')
  await expect(page.locator('.queue-free')).toHaveText('5 free places')
  // Lesson 2: yellow car 0 waits for the yellow ferry after the blue one; the way to the Schedule, which lists the next
  // ferries, pulses with the waiting row.
  await expect(page.locator('[data-tool="more"]')).not.toHaveAttribute('data-pulse')
  await car(page, 0).click()
  await idle(page)
  await expect(page.locator('.queue')).toHaveAttribute('data-pulse', '')
  await expect(page.locator('[data-tool="more"]')).toHaveAttribute('data-pulse', '')
  // Both ferries take blue: the Schedule explains priority.
  await page.locator('[data-tool="more"]').click()
  await page.locator('[data-tool="schedule"]').click()
  await expect(page.locator('dialog.schedule .schedule-priority')).toContainText('a car boards the left ferry first')
})

test('from level 3, the first shared colour pulses the way to the Schedule once instead of a tip', async ({ page }) => {
  // Level 5 starts with both ferries taking the same colour.
  await open(page, 'rovinj/5')
  await expect(page.locator('[data-tool="more"]')).toHaveAttribute('data-pulse', '')
  await expect(page.locator('.tip')).toBeHidden()
  await page.locator('.board .car[data-legal="true"]').first().click()
  await idle(page)
  await expect(page.locator('[data-tool="more"]')).not.toHaveAttribute('data-pulse')
})

test('the last ferry of a berth: the Schedule lists only it, the screen shows no next ferry', async ({ page }) => {
  await open(page, 'rovinj/1')
  // The right berth runs Yellow, Orange: once yellow car 2 has left with its ferry, Orange is the last one.
  for (const carId of [1, 0, 2]) {
    await idle(page)
    await car(page, carId).click()
  }
  await idle(page)
  await expect(page.locator('.berths')).not.toContainText('No more ferries')
  await page.locator('[data-tool="more"]').click()
  await page.locator('[data-tool="schedule"]').click()
  await expect(page.locator('.schedule-list[data-berth="1"] li')).toHaveCount(1)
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
  // Each picture only stands up from the plane of the parking (rotateX back by its tilt), scaled and moved as a whole:
  // never turned or slanted.
  for (const carId of [0, 1, 3, 4]) {
    const [turned, upright] = await car(page, carId)
      .locator('.car-body')
      .evaluate((element, tilt) => {
        const matrix = new DOMMatrix(getComputedStyle(element).transform)
        const linear = (m: DOMMatrix) => [m.m11, m.m12, m.m13, m.m21, m.m22, m.m23, m.m31, m.m32, m.m33].map((value) => value / m.m11)
        return [linear(matrix), linear(new DOMMatrix().rotateAxisAngle(1, 0, 0, -tilt))]
      }, PLANE.tilt)
    // To 5 places: the matrix comes back in single precision.
    turned.forEach((value, index) => expect(value, `car ${carId} stands upright, not turned`).toBeCloseTo(upright[index], 5))
  }
  // Nothing lies over the sprite: no arrow, colour mark or ×2 (BRIEF v1.4 point 1). The direction is painted as the
  // white arrow of the reference on the asphalt in front of the car, under it and clear of every car.
  for (const carId of [0, 1, 3, 4]) {
    await expect(car(page, carId).locator(':scope > :not(.car-body, .car-chevron)')).toHaveCount(0)
    const apart = await car(page, carId).evaluate((element) => {
      // The drawn sprites (object-fit: contain) against the painted arrow.
      const pictures = [...document.querySelectorAll<HTMLImageElement>('.board img.vehicle-sprite')].map((image) => {
        const frame = image.getBoundingClientRect()
        const scale = Math.min(frame.width / image.naturalWidth, frame.height / image.naturalHeight)
        const [width, height] = [image.naturalWidth * scale, image.naturalHeight * scale]
        return new DOMRect(frame.left + (frame.width - width) / 2, frame.top + (frame.height - height) / 2, width, height)
      })
      const chevron = element.querySelector('.car-chevron')!
      const paint = chevron.querySelector('.arrow-paint')!.getBoundingClientRect()
      const clear = pictures.every((own) => paint.right <= own.left + 0.5 || paint.left >= own.right - 0.5 || paint.bottom <= own.top + 0.5 || paint.top >= own.bottom - 0.5)
      return { clear, under: Number(getComputedStyle(chevron).zIndex) < 0 }
    })
    expect(apart, `car ${carId}`).toEqual({ clear: true, under: true })
  }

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

test('a ferry: the hull sprite of the skin painted in its colour, its ramp in that colour, an open place per capacity, loaded cars from behind', async ({ page }) => {
  await open(page, 'rovinj/1')
  const left = page.locator('.berth[data-berth="0"]')
  const right = page.locator('.berth[data-berth="1"]')
  // The default skin has hull 1; blue ferry of 2 places left, yellow of 1 place right. BRIEF v1.4 point 6: the whole
  // hull painted in the colour of the cargo (FERRY-1-PAINT), no tinted band over the plain sprite.
  await expect(left.locator('.ship-picture img.hull-sprite')).toHaveAttribute('src', /ferry-1-b\.webp/)
  await expect(right.locator('.ship-picture img.hull-sprite')).toHaveAttribute('src', /ferry-1-y\.webp/)
  await expect(page.locator('.hull-paint, .hull-shade')).toHaveCount(0)
  await expect(left.locator('.ferry-skin')).toBeVisible()
  const color = (name: string) => page.evaluate((token) => {
    const probe = document.createElement('span')
    probe.style.color = `var(${token})`
    document.body.append(probe)
    const value = getComputedStyle(probe).color
    probe.remove()
    return value
  }, name)
  // The ramp hangs from the stern: the picture RAMP-3D, its plate in the colour of the cargo, chevrons over it.
  for (const [berth, token] of [[left, '--car-b'], [right, '--car-y']] as const) {
    await expect(berth.locator('.ramp-body')).toHaveCSS('background-image', /ramp-3d\.webp/)
    await expect(berth.locator('.ramp-plate')).toHaveCSS('background-color', await color(token))
    await expect(berth.locator('.ramp-chevrons .chevron-paint')).toBeVisible()
  }
  // The colour and the occupancy are only for screen readers; the ramp and the places show them.
  await expect(left.locator('.ferry-info')).toHaveClass(/visually-hidden/)
  await expect(left.locator('.ferry-info .ferry-main')).toHaveAttribute('aria-label', /Blue/)
  await expect(page.locator('.symbol')).toHaveCount(0)
  // Every deck has its 2 × 2 places; as many are open as the ferry takes, the rest closed (LOG, "místa na palubách").
  for (const [berth, open] of [[left, 2], [right, 1]] as const) {
    await expect(berth.locator('.deck-unit')).toHaveCount(4)
    await expect(berth.locator('.deck-unit:not([data-closed])')).toHaveCount(open)
    await expect(berth.locator('.deck-unit[data-closed] .deck-mark')).toHaveCount(0)
  }
  await expect(left.locator('.deck-unit[data-filled]')).toHaveCount(0)
  // The ramp lies on the sprite, inside the ferry, and reaches the quay edge.
  const inside = await left.evaluate((berth) => {
    const ship = berth.querySelector('.ship-wrap')!.getBoundingClientRect()
    const ramp = berth.querySelector('.ramp')!.getBoundingClientRect()
    return ramp.left >= ship.left && ramp.right <= ship.right && ramp.top >= ship.top && Math.abs(ramp.bottom - ship.bottom) < 0.5
  })
  expect(inside).toBe(true)
  // Places are painted on the deck in the worn white of the parking, an open empty one with the white outline of a car.
  // The deck is a plane in perspective like the parking (its rows in the venice/8 test below): the two places of a
  // row lie side by side, as wide.
  const outline = await left.evaluate((berth) => {
    const units = [...berth.querySelectorAll('.deck-unit')].map((unit) => unit.getBoundingClientRect())
    return {
      border: getComputedStyle(berth.querySelector('.deck-unit')!, '::before').borderTopColor,
      transform: getComputedStyle(berth.querySelector('.deck')!).transform,
      first: units[0],
      second: units[1],
    }
  })
  expect(outline.border).toBe(await color('--paint'))
  expect(outline.transform).toMatch(/^matrix3d/)
  expect(outline.first.right).toBeLessThanOrEqual(outline.second.left + 0.5)
  expect(outline.first.top).toBeCloseTo(outline.second.top, 1)
  expect(outline.first.width).toBeCloseTo(outline.second.width, 1)
  await expect(left.locator('.deck-unit .deck-mark')).toHaveCount(2)
  await expect(left.locator('.deck-mark').first()).toHaveCSS('color', await color('--deck-mark'))
  await car(page, 1).click()
  await idle(page)
  await expect(left.locator('.deck-unit[data-filled] img.deck-sprite')).toHaveCount(1)
  await expect(left.locator('.deck-unit[data-filled] img.deck-sprite')).toHaveAttribute('src', /car-up-b\.webp/)
  await expect(left.locator('.deck-unit')).toHaveCount(4)
  await expect(left.locator('.deck-unit:not([data-closed]) .deck-mark')).toHaveCount(1)
})

test('a van covers its two cells on the grid and two places in the queue', async ({ page }) => {
  await open(page, 'split/4')
  // Green van 2 points up from [1, 0], its tail on [1, 1]; it can leave at once and waits in the queue.
  const van = car(page, 2)
  await expect(van).toHaveCSS('grid-row-start', '1')
  await expect(van).toHaveCSS('grid-row-end', 'span 2')
  await expect(van).toHaveCSS('grid-column-start', '2')
  await expect(van.locator('img.vehicle-sprite')).toHaveAttribute('src', /van-up-g\.webp/)
  await expect(van).toHaveAttribute('aria-label', /takes 2 places/)
  await expect(van).toHaveAttribute('data-mechanic', 'vans')
  // Its two bays in its column, the far one and the near one: the van covers both, from the top of the far one to the
  // bottom of the near one (the plane in perspective, so the near bay is the larger).
  const cols = Number((await screen(page).getAttribute('style'))?.match(/--cols: (\d+)/)?.[1])
  const lots = page.locator('.board .lot')
  const [lot, near, box] = await Promise.all([lots.nth(1).boundingBox(), lots.nth(cols + 1).boundingBox(), van.boundingBox()])
  if (!lot || !near || !box) throw new Error('missing box')
  expect(box.height).toBeGreaterThan(2 * lot.height)
  expect(box.y).toBeCloseTo(lot.y, 0)
  expect(box.y + box.height).toBeCloseTo(near.y + near.height, 0)
  expect(box.width).toBeGreaterThanOrEqual(near.width - 0.5)
  const picture = await van.locator('img.vehicle-sprite').boundingBox()
  expect(picture && picture.height, 'the van is drawn across both cells').toBeGreaterThan(1.5 * lot.height)
  await expect(van.locator('.arrow-shape, .car-double')).toHaveCount(0)
  await van.click()
  await idle(page)
  const waiting = page.locator('.queue .car[data-car="2"]')
  await expect(waiting).toHaveCSS('grid-column-end', 'span 2')
  await expect(waiting.locator('img.vehicle-sprite')).toHaveAttribute('src', /van-left-g\.webp/)
  await expect(page.locator('.queue-free')).toHaveText('3 free places')
  const [slot, parked] = await Promise.all([page.locator('.queue .slot').first().boundingBox(), waiting.boundingBox()])
  expect(parked && slot && parked.width, 'across two places').toBeGreaterThan(1.5 * (slot?.width ?? 0))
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

test('the ramp in the ferry colour keeps its chevrons in view for white, light and black cars', async ({ page }) => {
  // A ramp about 170 px wide, as on 1920 × 1080 before the ferries took their own scale on a landscape window (BRIEF
  // v1.4, "Po náčrtu 2", B2); the share of its edge in the picture falls with a smaller ramp.
  await page.setViewportSize({ width: 2560, height: 1440 })
  await open(page, 'rovinj/1')
  const ship = page.locator('.berth[data-berth="0"] .ship')
  const spread: Record<string, number> = {}
  // The ferry of each colour is drawn the same way; only the colour of its cars (`--patch`) changes.
  for (const token of ['--car-w', '--car-y', '--car-p', '--car-k', '--car-b']) {
    await ship.evaluate((element, value) => element.style.setProperty('--patch', `var(${value})`), token)
    spread[token] = await rampContrast(page, page.locator('.berth[data-berth="0"]'))
  }
  // White chevrons alone on a white ramp left about 0.09: their dark edge keeps them in view.
  for (const [token, value] of Object.entries(spread)) expect(value, `${token}: ${JSON.stringify(spread)}`).toBeGreaterThan(0.2)
})

// BRIEF v1.4, "Po náčrtu 3", 4, and "Náčrt 6 schválen", 3: the places of a ferry of 4, the most a ferry of the campaign
// takes, lie inside the rails of its deck, on a phone with a 5 × 5 grid and on landscape windows.
for (const viewport of [
  { width: 390, height: 844 },
  { width: 432, height: 768 },
  { width: 1366, height: 768 },
  { width: 1920, height: 1080 },
]) {
  test(`${viewport.width} × ${viewport.height} venice/8 (5 × 5): the 4 places of a ferry lie inside the rails of its deck`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await open(page, 'venice/8')
    const berth = page.locator('.berth[data-berth="1"]')
    await expect(berth.locator('.deck-unit')).toHaveCount(4)
    const { deck, units } = await berth.evaluate(async (element) => {
      const image = element.querySelector<HTMLImageElement>('.hull-sprite')!
      await image.decode()
      const box = image.getBoundingClientRect()
      const scale = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight)
      const [width, height] = [image.naturalWidth * scale, image.naturalHeight * scale]
      return {
        deck: { left: box.left + (box.width - width) / 2, top: box.bottom - height, width, height },
        units: [...element.querySelectorAll('.deck-unit')].map((unit) => unit.getBoundingClientRect().toJSON() as DOMRect),
      }
    })
    // The deck of the painted hull in shares of the sprite (layout.ts `HULL`, in shares of the ferry with its ramp).
    const [top, bottom] = [HULL.deck.top / HULL.sprite, HULL.deck.bottom / HULL.sprite]
    for (const unit of units) {
      expect(unit.left).toBeGreaterThanOrEqual(deck.left + HULL.deck.left * deck.width - 0.5)
      expect(unit.right).toBeLessThanOrEqual(deck.left + HULL.deck.right * deck.width + 0.5)
      expect(unit.top).toBeGreaterThanOrEqual(deck.top + top * deck.height - 0.5)
      expect(unit.bottom).toBeLessThanOrEqual(deck.top + bottom * deck.height + 0.5)
    }
    // Two rows of two from the bow (BRIEF v1.4, "Po náčrtu 4", 4) in the perspective of the parking: the far row drawn
    // narrower and shorter than the near one, and the two together as deep as the deck of the sprite (whole pixels of
    // the plane, 2 % and a pixel short of the deck: screen.ts).
    const [far, near] = [units.slice(0, 2), units.slice(2)]
    for (const row of [far, near]) expect(row[0].top).toBeCloseTo(row[1].top, 1)
    expect(far[0].bottom).toBeLessThanOrEqual(near[0].top + 0.5)
    expect(far[0].width).toBeLessThan(near[0].width)
    expect(far[0].height).toBeLessThan(near[0].height)
    expect(Math.abs(near[0].bottom - far[0].top - ((bottom - top) * deck.height * 0.98 - 1))).toBeLessThanOrEqual(2.5)
  })
}

test('a van on the deck is one sprite in a place of two cells, not two small cars', async ({ page }) => {
  await open(page, 'split/5')
  // Car 8 is a van whose colour matches a ferry of 3 or 4 places, so it boards at once and the ferry stays.
  await car(page, 8).click()
  await idle(page)
  const wide = page.locator('.deck-unit[data-span="2"]')
  await expect(wide).toHaveCount(1)
  await expect(wide.locator('img.deck-sprite')).toHaveAttribute('src', /(van|bus|truck)-up-\w\.webp/)
  // Sizes in the plane of the deck and of the upright vehicle, before the perspective draws them.
  const flat = (selector: string) =>
    wide.evaluate((unit, inner) => {
      const element = inner ? unit.querySelector<HTMLElement>(inner)! : (unit as HTMLElement)
      return { width: element.offsetWidth, height: element.offsetHeight }
    }, selector)
  const [unit, vehicle, deck] = await Promise.all([flat(''), flat('.deck-vehicle'), wide.evaluate((element) => (element.parentElement as HTMLElement).offsetWidth)])
  const size = (name: string) => screen(page).evaluate((game, property) => Number.parseFloat(getComputedStyle(game).getPropertyValue(property)), name)
  const [deckCar, fat, deckRow, gap] = await Promise.all([size('--deck-car'), size('--car-fat'), size('--deck-plane-h'), size('--deck-gap')])
  // One column of the deck (half of it less the gap between its places) and both its rows: two places.
  expect(Math.abs(unit.width - (deck - gap) / 2), 'one column wide').toBeLessThanOrEqual(1)
  expect(Math.abs(unit.height - (2 * deckRow + gap)), 'two places and their gap deep').toBeLessThanOrEqual(1)
  // The van as wide as a car on the deck (its box narrower by the widening of the sprite), standing at 92 % of the
  // depth of its bay so it stays inside it.
  expect(Math.abs(vehicle.width - deckCar / fat)).toBeLessThanOrEqual(1)
  expect(Math.abs(vehicle.height - (2 * deckRow + gap) * 0.92)).toBeLessThanOrEqual(1)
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

  await page.getByRole('button', { name: 'More' }).click()
  await page.getByRole('button', { name: /^\+1 space/ }).click()
  await idle(page)
  await expect(page.locator('.queue-free')).toHaveText('6 free places')
  await expect(page.locator('.queue .slot')).toHaveCount(6)
  await expect(page.getByRole('button', { name: /^\+1 space/ })).toBeDisabled()
  expect(errors).toEqual([])
})

test('the Schedule lists both berths and closes back to the game', async ({ page }) => {
  await open(page, 'rovinj/2')
  const more = page.getByRole('button', { name: 'More' })
  await expect(more).toHaveAttribute('aria-expanded', 'false')
  await more.click()
  await expect(more).toHaveAttribute('aria-expanded', 'true')
  await page.getByRole('button', { name: 'Schedule' }).click()
  const dialog = page.getByRole('dialog', { name: 'Schedule' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('heading', { name: '1 · Left' })).toBeVisible()
  await expect(dialog.getByRole('heading', { name: '2 · Right' })).toBeVisible()
  await expect(dialog.locator('[data-berth="0"] li')).toHaveText([/Blue2 placesNow/, /Yellow2 places/, /Green1 place/])
  await expect(dialog.locator('[data-berth="1"] li')).toHaveText([/Blue1 placeNow/, /Red1 place/, /Orange1 place/])
  // Priority is explained only here (BRIEF v1.4 point 4).
  await expect(dialog.locator('.schedule-priority')).toHaveText(
    'Left ferry first: when both ferries take the same colour, a car boards the left ferry first if it fits there. Otherwise it boards the right one if it fits there.',
  )
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(more).toBeFocused()
  await expect(more).toHaveAttribute('aria-expanded', 'false')
  await expect(screen(page)).not.toHaveAttribute('data-paused')
})

test('the small round button opens the panel with +1 space and the Schedule; Esc or a tap elsewhere closes it', async ({ page }) => {
  await open(page, 'rovinj/2')
  const more = page.getByRole('button', { name: 'More' })
  const panel = page.locator('.tool-panel')
  await expect(panel).toBeHidden()
  await more.click()
  await expect(panel).toBeVisible()
  await expect(panel.getByRole('button')).toHaveText(['+1 space3', 'Schedule'])
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(more).toBeFocused()
  await expect(screen(page)).not.toHaveAttribute('data-paused')
  await more.click()
  await page.locator('.level-pill').click()
  await expect(panel).toBeHidden()
  await more.click()
  await more.click()
  await expect(panel).toBeHidden()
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

/**
 * Cell size, and the side of a car's tap area on screen: its cell widened by the reach of layout.ts `tapReach`, which
 * follows the shortest side of a cell, the depth of the far row as drawn (layout.ts `parkingPlane`, its first cell).
 */
async function tapArea(page: Page, target: Locator) {
  const cell = Number.parseFloat(await screen(page).evaluate((game) => getComputedStyle(game).getPropertyValue('--cell')))
  const depth = await page.locator('.board .lot').first().evaluate((lot) => lot.getBoundingClientRect().height)
  const box = await target.boundingBox()
  if (!box) throw new Error('missing car')
  const reach = Math.min(4 + depth / 2, Math.max(0, (44 - depth) / 2))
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
      // The ferries are in view, and the page never scrolls: the picture is as tall as the window.
      for (const berth of [0, 1]) {
        for (const part of ['.ship-wrap', '.ramp']) {
          await expect(page.locator(`.berth[data-berth="${berth}"] ${part}`)).toBeInViewport({ ratio: 1 })
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(viewport.height)
      const boxes = await page.evaluate(() =>
        ['.topbar > *', '.ship-wrap', '.queue', '.board-area', '.tool-round']
          .flatMap((selector) => [...document.querySelectorAll(selector)].map((element) => ({ selector, rect: element.getBoundingClientRect() })))
          .map(({ selector, rect }) => ({ selector, top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right })),
      )
      for (const [index, a] of boxes.entries()) {
        for (const b of boxes.slice(index + 1)) {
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
      for (const target of await page.locator('.tool-round, .topbar .icon-button').all()) {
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

/** The first level of a port with a new mechanic shows its tip until the first move. */
const TIP_LEVEL = 'athinios/1'

test('an open window leaves no tip or booster panel standing over the dimmed game', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, TIP_LEVEL)
  await expect(page.locator('.tip')).toBeVisible()
  await page.locator('[data-tool="more"]').click()
  await page.locator('[data-tool="schedule"]').click()
  await expect(page.locator('dialog.schedule')).toBeVisible()
  await expect(page.locator('.tip')).toBeHidden()
  await expect(page.locator('.tool-panel')).toBeHidden()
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
  test(`${viewport.width} × ${viewport.height}: the tip over the ferry band under the top bar; Undo and Shuffle large and round, the small button's panel in view with one-line labels`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await open(page, TIP_LEVEL)
    const [tip, queue, notes] = await Promise.all([rect(page, '.tip'), rect(page, '.queue'), rect(page, '.sea-notes')])
    const topBar = await page.locator('.topbar > *').evaluateAll((parts) => Math.max(...parts.map((part) => part.getBoundingClientRect().bottom)))
    const low = LOW_WINDOWS.includes(`${viewport.width}x${viewport.height}`)
    if (!low) expect(tip.top, 'under the top bar').toBeGreaterThanOrEqual(topBar - 0.5)
    expect(tip.bottom, 'above the waiting row').toBeLessThanOrEqual(queue.top)
    expect(tip.left).toBeGreaterThanOrEqual(notes.left - 0.5)
    expect(tip.right).toBeLessThanOrEqual(notes.right + 0.5)

    const [undo, shuffle, more] = await Promise.all(['undo', 'shuffle', 'more'].map((tool) => rect(page, `[data-tool="${tool}"]`)))
    for (const [name, button] of [['undo', undo], ['shuffle', shuffle], ['more', more]] as const) {
      expect(button.width, `${name} is round`).toBeCloseTo(button.height, 0)
      expect(button.width, `${name} is a target`).toBeGreaterThanOrEqual(44)
      await expect(page.locator(`[data-tool="${name}"]`)).toHaveCSS('border-radius', '50%')
    }
    expect(undo.width, 'the small button is not larger').toBeGreaterThanOrEqual(more.width)
    if (!low) expect(undo.width, 'Undo and Shuffle are large').toBeGreaterThan(more.width)
    // The counts stay readable on the round buttons and in the panel.
    for (const tool of ['undo', 'shuffle']) await expect(page.locator(`[data-tool="${tool}"] .tool-stock`)).toHaveText('3')
    await page.locator('[data-tool="more"]').click()
    await expect(page.locator('[data-tool="space"] .tool-stock')).toHaveText('3')
    for (const tool of await page.locator('.tool-panel .tool').all()) {
      await expect(tool).toBeInViewport({ ratio: 1 })
      const fit = await tool.evaluate((button) => {
        const label = button.querySelector('.tool-label')!
        const box = label.getBoundingClientRect()
        const outer = button.getBoundingClientRect()
        return { lines: label.getClientRects().length, inside: box.left >= outer.left && box.right <= outer.right, height: outer.height, width: outer.width }
      })
      expect(fit.lines, 'one line').toBe(1)
      expect(fit.inside, 'inside its button').toBe(true)
      expect(Math.min(fit.width, fit.height)).toBeGreaterThanOrEqual(44)
    }
  })
}

const rect = (page: Page, selector: string) => page.locator(selector).first().evaluate((element) => element.getBoundingClientRect().toJSON() as DOMRect)
const cellOf = async (page: Page) => Number.parseFloat(await screen(page).evaluate((game) => getComputedStyle(game).getPropertyValue('--cell')))
/** Width per height of the portrait column: the reference picture, 941 × 1672. */
const COLUMN_ASPECT = 941 / 1672
/** The backdrop pictures (BRIEF v1.4 add-on D): their size and the quay edge the ramps land on, in their own pixels. */
const PICTURE = {
  portrait: { width: 1024, height: 1536, quay: [614, 620] },
  landscape: { width: 1536, height: 1024, quay: [532, 532] },
} as const

for (const viewport of [
  { width: 2560, height: 1440 },
  { width: 1920, height: 1080 },
  { width: 1366, height: 768 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
]) {
  test(`${viewport.width} × ${viewport.height}: the backdrop of the orientation covers the window, the scene lies on its free places, the ramps on its quay edge`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await open(page, 'rovinj/12')
    const orientation = viewport.width > viewport.height ? 'landscape' : 'portrait'
    const picture = PICTURE[orientation]
    await expect(screen(page)).toHaveAttribute('data-orientation', orientation)
    await expect(page.locator('.backdrop svg')).toHaveAttribute('data-orientation', orientation)
    // Only the picture of this orientation is asked for.
    const pictures = await screen(page).evaluate((game) => [...game.querySelectorAll('image')].map((image) => image.getAttribute('href') ?? ''))
    expect(pictures.length).toBeGreaterThan(0)
    expect(pictures.every((href) => href.includes(`bg-${orientation}`))).toBe(true)
    // Cover: the picture fills the scene in its own proportions, the surplus cut evenly. The scene is the window, or a
    // 16:9 part in its middle when the window is wider (844 × 390), with blurred strips of the picture at its sides.
    const scene = viewport.width - viewport.height * (16 / 9) < 1 ? viewport.width : viewport.height * (16 / 9)
    const sides = (viewport.width - scene) / 2
    const backdrop = await rect(page, '.backdrop')
    expect(backdrop.width / backdrop.height).toBeCloseTo(picture.width / picture.height, 3)
    expect(backdrop.left).toBeLessThanOrEqual(sides + 0.5)
    expect(backdrop.top).toBeLessThanOrEqual(0.5)
    expect(backdrop.right).toBeGreaterThanOrEqual(viewport.width - sides - 0.5)
    expect(backdrop.bottom).toBeGreaterThanOrEqual(viewport.height - 0.5)
    expect(Math.min(sides - backdrop.left, -backdrop.top), 'cut on one axis only').toBeLessThan(0.5)
    expect(backdrop.left + backdrop.right, 'centred').toBeCloseTo(viewport.width, 0)
    expect(backdrop.top + backdrop.bottom, 'centred').toBeCloseTo(viewport.height, 0)
    if (sides > 0) await expect(page.locator('.backdrop-fill')).toBeVisible()
    else await expect(page.locator('.backdrop-fill')).toBeHidden()
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(viewport.height)

    // Each ramp lands on the quay edge of the picture.
    const quay = picture.quay.map((y) => backdrop.top + (y / picture.height) * backdrop.height)
    const ships = await Promise.all([0, 1].map((berth) => rect(page, `.berth[data-berth="${berth}"] .ship-wrap`)))
    for (const berth of [0, 1]) {
      const ramp = await rect(page, `.berth[data-berth="${berth}"] .ramp`)
      expect(ramp.bottom).toBeCloseTo(ships[berth].bottom, 0)
      expect(ramp.bottom).toBeGreaterThanOrEqual(quay[0] - 1)
      expect(ramp.bottom).toBeLessThanOrEqual(quay[1] + 1)
    }
    const [queue, area, tools] = await Promise.all(['.queue', '.board-area', '.tools'].map((selector) => rect(page, selector)))
    const header = await page.locator('.topbar > *').evaluateAll((parts) => parts.map((part) => part.getBoundingClientRect().toJSON() as DOMRect))
    for (const part of header) expect(part.bottom, 'the top bar above the ferries').toBeLessThanOrEqual(Math.min(...ships.map((ship) => ship.top)) + 0.5)
    expect(Math.max(...ships.map((ship) => ship.bottom)), 'ferries above the waiting row').toBeLessThanOrEqual(queue.top + 0.5)
    if (orientation === 'portrait') {
      // One column at the window height, at most 941 : 1672 wide, in the middle, in bands down the window.
      const width = Math.min(viewport.width, viewport.height * COLUMN_ASPECT)
      const column = { left: (viewport.width - width) / 2, right: (viewport.width + width) / 2 }
      for (const part of [queue, area, ...ships]) {
        expect(part.left).toBeGreaterThanOrEqual(column.left - 0.5)
        expect(part.right).toBeLessThanOrEqual(column.right + 0.5)
      }
      for (const part of [queue, area, tools]) expect(Math.abs(part.left + part.right - viewport.width), 'in the middle').toBeLessThan(1)
      // The ferries where the reference has them: their middles at x 313.5 and 690 of its 941 px.
      ships.forEach((ship, index) => expect(Math.abs((ship.left + ship.right) / 2 - (column.left + FERRY.column[index] * width)), 'the ferries as in the reference').toBeLessThan(1))
      expect(queue.bottom, 'waiting row above the parking').toBeLessThanOrEqual(area.top + 0.5)
      expect(area.bottom, 'parking above the boosters').toBeLessThanOrEqual(tools.top + 0.5)
    } else {
      // Add-on C: the ferries at the top left in the sea (x up to 49 % of the picture), the waiting row on the quay under
      // them, the boosters under it, the parking on the square at the right, the top bar over the sea.
      const seaRight = backdrop.left + 0.49 * backdrop.width
      for (const ship of ships) expect(ship.right).toBeLessThanOrEqual(seaRight + 0.5)
      expect(ships[0].right).toBeLessThan(ships[1].left)
      expect(tools.top, 'boosters under the waiting row').toBeGreaterThanOrEqual(queue.bottom - 0.5)
      for (const part of [queue, tools]) expect(part.right, 'left of the parking').toBeLessThanOrEqual(area.left + 0.5)
      expect(area.left).toBeGreaterThanOrEqual(backdrop.left + 0.52 * backdrop.width - 0.5)
      for (const part of header) expect(part.right, 'the top bar over the sea').toBeLessThanOrEqual(seaRight + 0.5)
    }
    // The grid of the level is not stretched: square cells on a plane in perspective, the near row drawn at the cell,
    // the far one narrower and shorter; the plane in the middle of the parking across.
    const [cell, depth] = await screen(page).evaluate((game) => ['--cell', '--cell-h'].map((name) => Number.parseFloat(getComputedStyle(game).getPropertyValue(name))))
    expect(depth).toBe(cell)
    // The cells of an inner column: the outer columns slant with the converging sides, so their boxes are wider.
    const [[far, near], board] = await Promise.all([
      page.locator('.board .lot').evaluateAll((lots) =>
        lots.filter((lot) => (lot as HTMLElement).style.gridColumn === '2').map((lot) => lot.getBoundingClientRect().toJSON() as DOMRect),
      ).then((column) => [column[0], column[column.length - 1]]),
      rect(page, '.board'),
    ])
    // A cell of the near row is drawn about as large as the cell, one of the far row narrower and shorter.
    expect(near.width).toBeGreaterThan(cell * 0.95)
    expect(near.width).toBeLessThan(cell * 1.05)
    expect(near.height).toBeLessThan(cell)
    expect(far.width).toBeLessThan(near.width)
    expect(far.height).toBeLessThan(near.height)
    expect(Math.abs(board.left + board.right - area.left - area.right)).toBeLessThan(1)
    // Down to the boosters on a portrait window (BRIEF v1.4, "Po náčrtu 5"), in the middle of the square on a landscape one.
    if (orientation === 'portrait') expect(board.bottom).toBeCloseTo(area.bottom, 0)
    else expect(Math.abs(board.top + board.bottom - area.top - area.bottom)).toBeLessThan(1)
  })
}

test('2560 × 1080: wider than 16:9, the scene of a 16:9 window of that height in the middle and the blurred backdrop at the sides', async ({ page }) => {
  await page.setViewportSize({ width: 2560, height: 1080 })
  await open(page, 'rovinj/5')
  const backdrop = await rect(page, '.backdrop')
  expect(backdrop.width).toBeCloseTo(1920, 0)
  expect(backdrop.left).toBeCloseTo(320, 0)
  expect(backdrop.top).toBeCloseTo(-100, 0)
  expect(await rect(page, '.backdrop-fill')).toMatchObject({ left: 0, top: 0, width: 2560, height: 1080 })
  await expect(page.locator('.backdrop-fill svg')).toHaveCSS('filter', /blur/)
  for (const berth of [0, 1]) expect((await rect(page, `.berth[data-berth="${berth}"] .ramp`)).bottom).toBeCloseTo(-100 + (532 / 1024) * 1280, 0)
})

/** Top and bottom of each band in % of the column height (the window height), and the ferry widths in % of its width. */
async function bandsOf(page: Page) {
  const viewport = page.viewportSize()!
  const width = Math.min(viewport.width, viewport.height * COLUMN_ASPECT)
  const share = (value: number) => (value / viewport.height) * 100
  const [queue, area, tools, ...ships] = await Promise.all(
    ['.queue', '.board-area', '.tools', '.berth[data-berth="0"] .ship-wrap', '.berth[data-berth="1"] .ship-wrap'].map((selector) => rect(page, selector)),
  )
  const header = await page.locator('.topbar > *').evaluateAll((parts) => Math.max(...parts.map((part) => part.getBoundingClientRect().bottom)))
  const rounds = await page.locator('.tool-round').evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().toJSON() as DOMRect))
  return {
    width,
    header: share(header),
    ferries: [share(Math.min(...ships.map((ship) => ship.top))), share(Math.max(...ships.map((ship) => ship.bottom)))],
    ferryWidth: ships.map((ship) => (ship.width / width) * 100),
    queue: [share(queue.top), share(queue.bottom)],
    queueWidth: queue.width,
    board: [share(area.top), share(area.bottom)],
    boardWidth: area.width,
    tools: [share(tools.top), share(tools.bottom)],
    buttons: [share(Math.min(...rounds.map((button) => button.top))), share(Math.max(...rounds.map((button) => button.bottom)))],
  }
}

// The bands of the reference (BRIEF v1.4), ±1.5 percentage points of the column height, on level 5 (rovinj/5, 4 × 3) on
// a phone. The phone's picture is as tall as the window, so its bands are the window's. The parking lies right under
// the waiting row and the boosters right under the parking, as far as in the reference (±1 point of the window
// height), the paving left under the boosters (BRIEF v1.4, "Náčrt 6 schválen", 2).
for (const [viewport, ferryWidth] of [[{ width: 390, height: 844 }, [33.2, 40]]] as const) {
  test(`${viewport.width} × ${viewport.height} level 5: top bar 0–9 %, ferries 9–40 %, waiting row from 41 %, the parking and the boosters right under it as in the reference`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport)
    await open(page, 'rovinj/5')
    const bands = await bandsOf(page)
    testInfo.annotations.push({ type: 'bands', description: JSON.stringify(bands) })
    const near = (value: number, share: number, label: string, within = 1.5) => expect(Math.abs(value - share), `${label}: ${value.toFixed(1)} %`).toBeLessThanOrEqual(within)
    expect(bands.header, 'top bar').toBeLessThanOrEqual(9 + 1.5)
    near(bands.ferries[0], 9, 'ferries top')
    near(bands.ferries[1], 40, 'ferries bottom (ramps)')
    // A third of the column each (313 of 941 px); a phone column, narrower than the reference, takes up to 40 % to reach
    // up the band.
    for (const share of bands.ferryWidth) {
      expect(share).toBeGreaterThanOrEqual(ferryWidth[0] - 0.01)
      expect(share).toBeLessThanOrEqual(ferryWidth[1] + 0.01)
    }
    near(bands.queue[0], 41, 'waiting row top')
    // No empty paving under the grid and no curb (BRIEF v1.4, "Po náčrtu 4", 1): the parking ends with its plane.
    const [plane, area] = await Promise.all([rect(page, '.board'), rect(page, '.board-area')])
    expect(area.bottom - plane.bottom).toBeGreaterThanOrEqual(0)
    expect(area.bottom - plane.bottom).toBeLessThanOrEqual(1)
    // From the painted places to the asphalt 38 of 1672 px as in the reference, from the asphalt to the boosters 39.5.
    const places = await page.locator('.queue .slot').evaluateAll((slots) => Math.max(...slots.map((slot) => slot.getBoundingClientRect().bottom)))
    near(((plane.top - places) / viewport.height) * 100, (38 / 1672) * 100, 'the parking under the waiting row', 1)
    near(bands.buttons[0] - (plane.bottom / viewport.height) * 100, (39.5 / 1672) * 100, 'the boosters under the parking', 1)
    expect(bands.tools[1]).toBeLessThanOrEqual(100)
    expect(bands.buttons[1]).toBeLessThanOrEqual(100)
    // The waiting row spans the column less its margin of 8 px on each side, the parking half the margin further: nearly
    // the whole width as in the reference.
    expect(bands.queueWidth).toBeCloseTo(bands.width - 16, 0)
    expect(bands.boardWidth).toBeCloseTo(bands.width - 8, 0)
  })
}

// BRIEF v1.4, "Po náčrtu 5" and "Náčrt 6 schválen", 1 and 2: the parking takes the height between the waiting row and
// the boosters, its cell at most the pitch of the columns of the reference (907 of 941 px over 4 columns), less where
// that height takes no more; its cars about 18 % larger than in the reference.
test('390 × 844: the parking between the waiting row and the boosters, its cell at most the pitch of the reference (4 × 3, 5 × 5, 3 × 6, 4 × 6)', async ({ page, browser, baseURL }, testInfo) => {
  const viewport = { width: 390, height: 844 }
  await page.setViewportSize(viewport)
  const measured: Record<string, number> = {}
  for (const [route, cols, rows] of [
    ['rovinj/3', 4, 3],
    ['copenhagen/15', 5, 5],
    ['amsterdam/4', 3, 6],
    ['athinios/15', 4, 6],
  ] as const) {
    const target = await browser.newPage({ viewport, baseURL })
    await open(target, route)
    expect(await screen(target).getAttribute('style')).toContain(`--cols: ${cols}; --rows: ${rows}`)
    const [cell, area, board, tools] = await Promise.all([cellOf(target), rect(target, '.board-area'), rect(target, '.board'), rect(target, '.tools')])
    // Padding of 8 px inside the parking (more where small cars take taps around them) and gaps of 4 px between the
    // cells across; down, the largest cell whose plane, drawn in perspective, fits the band of the parking.
    const parts = { grid: { cols, rows }, cellGap: 4, pad: 8, queuePad: 4, places: 5, badge: 0, target: 44 }
    const across = Math.floor((area.width - 16 - (cols - 1) * 4) / cols)
    const reference = Math.floor(REFERENCE_PITCH * viewport.width - 4)
    expect(cell, `${route}: across the parking`).toBeLessThanOrEqual(across)
    expect(cell, `${route}: no larger than the reference`).toBeLessThanOrEqual(reference)
    const [fits, larger] = [parkingPlane(cell, parts), parkingPlane(cell + 1, parts)]
    expect(fits.width, route).toBeLessThanOrEqual(area.width + 0.5)
    expect(fits.height, route).toBeLessThanOrEqual(area.height + 0.5)
    // A smaller cell only where a larger one does not fit over the boosters (its waiting row grows by a pixel or two
    // with it). The asphalt is the grid and its margins, across the column and as deep as the parking.
    const buttons = await target.locator('.tools > .tool-round').first().evaluate((button) => button.getBoundingClientRect().top)
    const limit = buttons - (39.5 / 1672) * viewport.height
    expect(area.bottom, `${route}: over the boosters`).toBeLessThanOrEqual(limit + 1)
    if (cell < Math.min(across, reference)) expect(area.top + Math.ceil(larger.height), `${route}: the largest cell that fits`).toBeGreaterThan(limit - 2)
    expect(tools.top - area.bottom, route).toBeGreaterThanOrEqual(0)
    for (const [side, value] of Object.entries({ left: board.left - area.left, right: area.right - board.right, bottom: area.bottom - board.bottom }))
      expect(Math.abs(value), `${route}: the asphalt across the band, ${side}`).toBeLessThanOrEqual(0.5)
    expect(board.top, route).toBeGreaterThanOrEqual(area.top - 0.5)
    // Every car no wider against the window than the widest of the reference (197 px across the rows, 100 along them).
    const cars = await target.locator('.board .car[data-size="1"]').evaluateAll((elements) =>
      Promise.all(
        elements.map(async (car) => {
          const image = car.querySelector('img.vehicle-sprite') as HTMLImageElement
          await image.decode()
          // On the parking the picture fills its box (game.css).
          return { along: ['N', 'S'].includes((car as HTMLElement).dataset.dir ?? ''), width: image.getBoundingClientRect().width }
        }),
      ),
    )
    expect(cars.length, route).toBeGreaterThan(0)
    for (const car of cars) expect(car.width / viewport.width, `${route}: a car at most 18 % larger than in the reference`).toBeLessThanOrEqual(((car.along ? 100 : 197) / 941) * LANE.grow * 1.03)
    measured[route] = cell
    await target.close()
  }
  testInfo.annotations.push({ type: 'cells', description: JSON.stringify(measured) })
  expect(measured['rovinj/3']).toBeGreaterThan(measured['copenhagen/15'])
})

// Add-on C with "Po náčrtu 2", B2: on a landscape window each part has its own scale. The ferries fill the sea whatever
// the grid, and the parking fills the square: its asphalt as wide as the square, or as high where the grid is tall.
test('1920 × 1080: the ferries the same for every grid, the parking filling the square (4 × 3, 5 × 5, 4 × 6, 6 × 4)', async ({ page, browser, baseURL }, testInfo) => {
  const viewport = { width: 1920, height: 1080 }
  await page.setViewportSize(viewport)
  const measured: Record<string, { cell: number; ship: number }> = {}
  for (const [route, cols, rows] of [
    ['rovinj/3', 4, 3],
    ['copenhagen/15', 5, 5],
    ['athinios/15', 4, 6],
    ['copenhagen/13', 6, 4],
  ] as const) {
    const target = await browser.newPage({ viewport, baseURL })
    await open(target, route)
    expect(await screen(target).getAttribute('style')).toContain(`--cols: ${cols}; --rows: ${rows}`)
    const [cell, area, board, ship] = await Promise.all([cellOf(target), rect(target, '.board-area'), rect(target, '.board'), rect(target, '.berth .ship')])
    expect(board.left, route).toBeGreaterThanOrEqual(area.left - 0.5)
    expect(board.right, route).toBeLessThanOrEqual(area.right + 0.5)
    expect(board.top, route).toBeGreaterThanOrEqual(area.top - 0.5)
    expect(board.bottom, route).toBeLessThanOrEqual(area.bottom + 0.5)
    expect(Math.min(area.width - board.width, area.height - board.height), `${route}: fills the square`).toBeLessThanOrEqual(1)
    measured[route] = { cell, ship: ship.width }
    await target.close()
  }
  testInfo.annotations.push({ type: 'cells', description: JSON.stringify(measured) })
  const ships = Object.values(measured).map((value) => value.ship)
  for (const ship of ships) expect(ship).toEqual(ships[0])
  expect(measured['rovinj/3'].cell).toBeGreaterThan(measured['copenhagen/15'].cell)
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
  test(`${viewport.width} × ${viewport.height}: nothing is drawn over the ramps and the deck places, the ferry label is for screen readers only`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await open(page, 'rovinj/2')
    for (const berth of [0, 1]) {
      const info = page.locator(`.berth[data-berth="${berth}"] .ferry-info`)
      await expect(info.locator('.occupancy')).toHaveText(/\d\/\d/)
      const label = await info.boundingBox()
      expect(label && label.width * label.height, `berth ${berth}: the label takes no room`).toBeLessThanOrEqual(1)
      // Inside a ferry only its picture, its deck places and its ramp are drawn.
      const drawn = await page.locator(`.berth[data-berth="${berth}"] .ship > *`).evaluateAll((parts) =>
        parts.filter((part) => part.getBoundingClientRect().width > 1 && getComputedStyle(part).visibility !== 'hidden').map((part) => part.className),
      )
      expect(drawn).toEqual(['ship-picture', 'deck', 'ramp'])
    }
  })
}

test('the parking has lanes, not bays: lines along the sides of the vehicles, none between them, kept when a car leaves', async ({ page }) => {
  await open(page, 'rovinj/1')
  const lanes = () =>
    page.locator('.board .lane').evaluateAll((elements) =>
      elements.map((lane) => {
        const lines = getComputedStyle(lane, '::before')
        return {
          way: (lane as HTMLElement).dataset.way,
          area: `${(lane as HTMLElement).style.gridColumn}|${(lane as HTMLElement).style.gridRow}`,
          sides: [lines.borderTopWidth, lines.borderRightWidth, lines.borderBottomWidth, lines.borderLeftWidth].map((width) => Number.parseFloat(width) > 0),
        }
      }),
    )
  const before = await lanes()
  expect(before.length).toBeGreaterThan(0)
  // Two lines on the long sides of a lane, its ends open.
  for (const lane of before) expect(lane.sides, lane.area).toEqual(lane.way === 'along' ? [false, true, false, true] : [true, false, true, false])
  // Green cars 4 and 5 point down side by side in the near row, each in a lane of its own column.
  for (const carId of [4, 5]) {
    const at = await car(page, carId).evaluate((element) => `${element.style.gridColumn.split(' ')[0]}|${element.style.gridRow.split(' ')[0]}`)
    expect(before.some((lane) => lane.way === 'along' && lane.area.replace(/ \/ span \d+/g, '') === at), `car ${carId} at ${at}: ${JSON.stringify(before)}`).toBe(true)
  }
  // Car 1 leaves; its lane stays painted, as on a parking.
  await car(page, 1).click()
  await idle(page)
  expect(await lanes()).toEqual(before)
})

test('390 × 844: the places on the deck are painted at least 3 px, as thick for their size as the parking lines', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, 'rovinj/2')
  const lines = await page.evaluate(() => {
    const game = getComputedStyle(document.querySelector('section.game')!)
    return {
      deck: Number.parseFloat(getComputedStyle(document.querySelector('.deck-unit')!, '::before').borderTopWidth),
      lot: Math.max(...(['borderLeftWidth', 'borderTopWidth'] as const).map((side) => Number.parseFloat(getComputedStyle(document.querySelector('.board .lane')!, '::before')[side]))),
      deckCar: Number.parseFloat(game.getPropertyValue('--deck-car')),
      cell: Number.parseFloat(game.getPropertyValue('--cell')),
    }
  })
  expect(lines.deck).toBeGreaterThanOrEqual(3)
  // Against the car in the place: a car along the rows of the parking is `LANE.along` of a cell wide, `LANE.grow` larger.
  expect(lines.deck / lines.deckCar).toBeGreaterThanOrEqual(lines.lot / (LANE.along * LANE.grow * lines.cell))
})

/**
 * The drawn vehicle of an element: its sprite box on the parking (object-fit fill), else the picture contained in its
 * laid-out box, through the transforms of the sprite (a waiting car and a car on a deck are drawn wider, `--car-fat`).
 */
const pictureOf = (target: Locator) =>
  target.locator('img').first().evaluate(async (image: HTMLImageElement) => {
    // A sprite just drawn (on the deck) may still be loading.
    await image.decode()
    const box = image.getBoundingClientRect()
    if (getComputedStyle(image).objectFit === 'fill') return { left: box.left, top: box.top, width: box.width, height: box.height }
    const scale = Math.min(image.offsetWidth / image.naturalWidth, image.offsetHeight / image.naturalHeight)
    const width = (image.naturalWidth * scale * box.width) / image.offsetWidth
    const height = (image.naturalHeight * scale * box.height) / image.offsetHeight
    return { left: box.left + (box.width - width) / 2, top: box.top + (box.height - height) / 2, width, height }
  })

for (const viewport of [
  { width: 1920, height: 1080 },
  { width: 390, height: 844 },
]) {
  test(`${viewport.width} × ${viewport.height}: a car stands upright in its lane and fills it, 18 % larger than in the reference; in the waiting row as large as in the far row, smaller on the deck`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport)
    await open(page, 'rovinj/1')
    const landscape = viewport.width > viewport.height
    const size = (name: string) => screen(page).evaluate((game, property) => Number.parseFloat(getComputedStyle(game).getPropertyValue(property)), name)
    const cell = await size('--cell')
    for (const target of await page.locator('.board .car').all()) {
      const box = await target.boundingBox()
      const picture = await pictureOf(target)
      if (!box) throw new Error('missing car')
      // Inside its cell across, standing on it: from its near edge up, no higher than the cell is drawn deep.
      expect(picture.left, 'inside its cell').toBeGreaterThanOrEqual(box.x)
      expect(picture.left + picture.width).toBeLessThanOrEqual(box.x + box.width)
      expect(picture.top + picture.height).toBeLessThanOrEqual(box.y + box.height)
      expect(picture.top).toBeGreaterThanOrEqual(box.y - box.height * 0.05)
      // One cell: its box at most the cell and the slant of an outer column of the plane, whose sides converge more
      // since sketch 5.
      expect(box.width, 'a car takes one cell').toBeLessThan(cell * 1.2)
      expect(box.height).toBeLessThan(cell)
    }
    // The vehicles stand close in lanes between thin white lines as in the reference (BRIEF v1.4, "Po náčrtu 5" and
    // "Náčrt 6 schválen", 1; layout.ts `LANE`): a car across the rows `LANE.across` of its pitch across (its cells with
    // the gaps) long, one along them `LANE.grow` times `LANE.along` of it wide and at most `LANE.long` of its pitch long;
    // each takes at least `LANE.fill` of its lane between the lines and never more than the lane.
    const fills = await page.evaluate(() => {
      const board = document.querySelector<HTMLElement>('.board')!
      const style = getComputedStyle(board)
      const gap = Number.parseFloat(style.rowGap)
      const matrix = new DOMMatrix(style.transform)
      const [originX, originY] = style.transformOrigin.split(' ').map(Number.parseFloat)
      const cars = [...board.querySelectorAll<HTMLElement>('.car')]
      const lanes = [...board.querySelectorAll<HTMLElement>('.lane')]
      board.style.transform = 'none'
      const flat = board.getBoundingClientRect()
      const boxes = cars.map((car) => car.getBoundingClientRect())
      board.style.transform = ''
      const project = (x: number, y: number) => {
        const point = matrix.transformPoint(new DOMPoint(x - originX - flat.left, y - originY - flat.top, 0, 1))
        return { x: flat.left + originX + point.x / point.w, y: flat.top + originY + point.y / point.w }
      }
      const span = (value: string) => {
        const [start, count = 1] = value.split('/').map((part) => Number.parseInt(part.replace('span', ''), 10))
        return [start, start + count - 1]
      }
      const covers = (lane: HTMLElement, car: HTMLElement) =>
        (['gridColumn', 'gridRow'] as const).every((axis) => {
          const [[laneStart, laneEnd], [carStart, carEnd]] = [span(lane.style[axis]), span(car.style[axis])]
          return laneStart <= carStart && carEnd <= laneEnd
        })
      return cars.map((car, index) => {
        const way: 'along' | 'across' = car.dataset.dir === 'N' || car.dataset.dir === 'S' ? 'along' : 'across'
        const lane = lanes.find((candidate) => candidate.dataset.way === way && covers(candidate, car))!
        const box = boxes[index]
        const [x, y] = [(box.left + box.right) / 2, (box.top + box.bottom) / 2]
        const value = (name: string) => Number.parseFloat(lane.style.getPropertyValue(name))
        // On the parking the picture fills its box (game.css).
        const { width, height } = car.querySelector<HTMLImageElement>('img.vehicle-sprite')!.getBoundingClientRect()
        const pitch = project(box.right + gap / 2, y).x - project(box.left - gap / 2, y).x
        if (way === 'across') {
          const between = project(x, box.bottom - value('--lane-bottom')).y - project(x, box.bottom - value('--lane-bottom') - value('--lane-depth')).y
          return { car: car.dataset.car, way, ofPitch: width / pitch, long: 0, ofLane: height / between }
        }
        const deep = project(x, box.bottom + gap / 2).y - project(x, box.top - gap / 2).y
        const between = project(x + value('--lane-width') / 2, y).x - project(x - value('--lane-width') / 2, y).x
        return { car: car.dataset.car, way, ofPitch: width / pitch, long: height / deep, ofLane: width / between }
      })
    })
    expect(fills.length).toBeGreaterThan(0)
    for (const fill of fills) {
      const ofPitch = fill.way === 'across' ? LANE.across : LANE.along * LANE.grow
      expect(Math.abs(fill.ofPitch - ofPitch), `car ${fill.car} ${fill.way}: against its pitch`).toBeLessThanOrEqual(0.02)
      expect(fill.ofLane, `car ${fill.car} in its lane`).toBeGreaterThanOrEqual(LANE.fill - 0.02)
      expect(fill.ofLane, `car ${fill.car} in its lane`).toBeLessThanOrEqual(1.02)
      expect(fill.long, `car ${fill.car} within its pitch`).toBeLessThanOrEqual(LANE.long + 0.01)
    }
    // Car 1 (blue, up) boards the blue left ferry at once; red car 3 waits in the queue, facing the ferries.
    await car(page, 3).click()
    await idle(page)
    const queueSize = (name: string) => screen(page).locator('.queue-slots').evaluate((slots, property) => Number.parseFloat(getComputedStyle(slots).getPropertyValue(property)), name)
    const [queueCar, placeHeight] = await Promise.all([queueSize('--queue-car'), queueSize('--place-h')])
    const band = await rect(page, '.queue')
    // As large on screen as a car of the far row (car 0 in rovinj/1), or less when a portrait band is too low for it
    // (padding of 4 px); square in the plane of the row.
    const perspective = await screen(page).evaluate((game) => Number.parseFloat(getComputedStyle(game).getPropertyValue('--scene-p')))
    const bandLimit = Math.floor(planeFor(band.height, perspective) - 8)
    expect(queueCar).toBeLessThanOrEqual(bandLimit)
    expect(placeHeight).toBe(queueCar)
    // The pictures as drawn, both from the sheet facing up: the waiting car 3 and car 1 of the far row. (Their boxes no
    // longer compare: on the parking the box is the picture, in the waiting row the place.)
    const [waiting, farCar] = await Promise.all([pictureOf(page.locator('.queue .car[data-car="3"]')), pictureOf(car(page, 1))])
    testInfo.annotations.push({ type: 'queue', description: `waiting ${waiting.height}, far row ${farCar.height}, band limit ${bandLimit}` })
    if (queueCar < bandLimit) expect(Math.abs(waiting.height - farCar.height), 'as large as in the far row').toBeLessThanOrEqual(1.5)
    else expect(waiting.height, 'at most as large as in the far row').toBeLessThanOrEqual(farCar.height + 1.5)
    await car(page, 1).click()
    await idle(page)
    const onDeck = await pictureOf(page.locator('.berth[data-berth="0"] .deck-unit[data-filled]'))
    // On the deck about 18 % larger against its ferry than in the reference (63.5 of 313 px) in the plane of the deck
    // (on screen a car at the bow is drawn a little smaller), within its place: a column of the deck between its rails
    // (layout.ts `HULL.deck`), less the gap.
    const ship = await rect(page, '.berth[data-berth="0"] .ship')
    const inPlane = await page.locator('.berth[data-berth="0"] .deck-unit[data-filled] .deck-vehicle').evaluate((vehicle: HTMLElement) => {
      const fat = Number.parseFloat(getComputedStyle(vehicle).getPropertyValue('--car-fat'))
      return vehicle.offsetWidth * fat
    })
    expect(inPlane / ship.width).toBeGreaterThanOrEqual((63.5 / 313) * 1.12)
    expect(onDeck.width).toBeLessThanOrEqual(((HULL.deck.right - HULL.deck.left) * ship.width - 4) / 2 + 0.5)
    testInfo.annotations.push({ type: 'sizes', description: `fills ${fills.map((fill) => `${fill.ofPitch.toFixed(3)}/${fill.ofLane.toFixed(3)}`)}, cell ${cell}, waiting ${queueCar}, deck car ${onDeck.width}, landscape ${landscape}` })
    // At most the mast and the top of the bridge (layout.ts `HULL.crop`) are cut by the sea.
    const visible = await rect(page, '.berth[data-berth="0"] .ship-wrap')
    expect(visible.height / ship.height).toBeGreaterThanOrEqual(1 - HULL.crop - 0.01)
    expect(visible.bottom).toBeCloseTo(ship.bottom, 0)
  })
}

// A6: on the plane in perspective a tap still takes the car where it is drawn, and every car keeps 44 px to tap.
test('390 × 844 rovinj/5: a tap on the middle of each car as drawn takes that car; each tap area is at least 44 × 44 px on screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, 'rovinj/5')
  const cars = await page.locator('.board .car').all()
  expect(cars.length).toBeGreaterThan(0)
  for (const target of cars) {
    const id = await target.getAttribute('data-car')
    const [picture, box] = await Promise.all([pictureOf(target), target.boundingBox()])
    if (!box) throw new Error('missing car')
    expect(box.width, `car ${id}`).toBeGreaterThanOrEqual(44)
    expect(box.height, `car ${id}`).toBeGreaterThanOrEqual(44)
    const [x, y] = [picture.left + picture.width / 2, picture.top + picture.height / 2]
    const hit = await page.evaluate(([px, py]) => document.elementFromPoint(px, py)?.closest('.car')?.getAttribute('data-car'), [x, y])
    expect(hit, `the middle of car ${id} as drawn`).toBe(id)
  }
  // A real tap in the middle of a car that can leave takes it off the parking.
  const [leaving] = legalExits(createGame(ROVINJ_5 as Level, { levelNumber: 5, spaceLimit: 1 }))
  const picture = await pictureOf(car(page, leaving))
  await page.mouse.click(picture.left + picture.width / 2, picture.top + picture.height / 2)
  await expect(car(page, leaving)).toHaveCount(0)
})

// Low landscape windows on a desktop (no rotate prompt there): the landscape scene at the scale of its ferries, cells
// below 44 px with a tap area reaching into the neighbouring cells, nothing scrolls.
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
  for (const target of await page.locator('.tool-round, .topbar .icon-button').all()) {
    await expect(target).toBeInViewport({ ratio: 1 })
    const box = await target.boundingBox()
    expect(box?.width).toBeGreaterThanOrEqual(44)
    expect(box?.height).toBeGreaterThanOrEqual(44)
  }
  const boxes = await page.evaluate(() =>
    ['.board-area', '.berth .ship-wrap', '.queue', '.tool-round', '.topbar > *'].flatMap((selector) =>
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
  test(`${viewport.width} × ${viewport.height}: the landscape scene at its scale, a car taken by a tap beside it`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport)
    await open(page, 'rovinj/1')
    await expectLowWindowFits(page, viewport)
    // Car 1 stands in the top left cell; a tap just above it, on the asphalt beyond the grid, still takes it.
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

test('320 × 568 athinios/15: a tap at the outer edge of the tap area of a car in the top or bottom row takes that car', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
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
    // Cells on this window (a small phone with the tallest grid of the campaign) are below 44 px and take taps 7 px
    // around them. A landscape window fills the square with the parking (BRIEF v1.4, "Po náčrtu 2", B2), so its cells
    // are larger.
    expect(reach, 'the cells are small enough to take taps around them').toBeGreaterThanOrEqual(7)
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
