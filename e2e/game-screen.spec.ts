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
  await expect(left.locator('.ferry-badge')).toHaveText('Priorityif the car fits')
  await expect(right.locator('.ferry-badge')).toHaveText('Thenif the car fits')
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

test('a ferry: the hull sprite of the skin, the ramp in its colour, a place per capacity, loaded cars from behind', async ({ page }) => {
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
  await expect(left.locator('.ramp')).toHaveCSS('background-color', await color('--car-b'))
  await expect(right.locator('.ramp')).toHaveCSS('background-color', await color('--car-y'))
  await expect(left.locator('.ramp')).toBeVisible()
  await expect(left.locator('.ferry-info .patch[data-color="B"]')).toBeVisible()
  // The next ferry on the left (red) is the same hull, small, with its ramp in its colour.
  await expect(left.locator('.next-ferry img.hull-sprite')).toHaveAttribute('src', /ferry-1\.webp/)
  await expect(left.locator('.next-ferry .next-ramp')).toHaveCSS('background-color', await color('--car-r'))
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

test('a van on the deck is one sprite across two places, not two small cars', async ({ page }) => {
  await open(page, 'split/5')
  // Car 8 is a van whose colour matches a ferry of 3 or 4 places, so it boards at once and the ferry stays.
  await car(page, 8).click()
  await idle(page)
  const wide = page.locator('.deck-unit[data-span="2"]')
  await expect(wide).toHaveCount(1)
  await expect(wide.locator('img.deck-sprite')).toHaveAttribute('src', /(van|bus|truck)-left-\w\.webp/)
  const [unit, row] = await Promise.all([wide.boundingBox(), wide.locator('xpath=..').boundingBox()])
  expect(unit && row && unit.width, 'it lies across the whole deck row').toBeGreaterThan(0.8 * (row?.width ?? 1) - 10)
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
      // The ferries are in view without scrolling. Only a portrait window too small for 44 px targets makes the picture
      // taller and scrolls to the grid and the boosters; a landscape one never scrolls.
      for (const berth of [0, 1]) {
        for (const part of ['.ship-wrap', '.ferry-info', '.ramp']) {
          await expect(page.locator(`.berth[data-berth="${berth}"] ${part}`)).toBeInViewport({ ratio: 1 })
        }
      }
      const landscape = viewport.width >= viewport.height
      if (landscape) expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(viewport.height)
      const boxes = await page.evaluate(() =>
        ['.topbar', '.berths', '.queue', '.board', '.tools', '.next-ferry:not([hidden])', '.ship-wrap']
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
      for (const target of await page.locator('.board .car, .tool, .topbar .icon-button').all()) {
        if (!landscape) await target.scrollIntoViewIfNeeded()
        await expect(target).toBeInViewport({ ratio: 0.99 })
        const box = await target.boundingBox()
        expect(box?.width).toBeGreaterThanOrEqual(44)
        expect(box?.height).toBeGreaterThanOrEqual(44)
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
  { width: 320, height: 568 },
  { width: 640, height: 360 },
  { width: 844, height: 390 },
]) {
  test(`${viewport.width} × ${viewport.height}: priority marks lie over their ferries apart from the tip and ferry info, booster labels fit one line`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await open(page, 'rovinj/2')
    await expect(page.locator('.tip')).toBeVisible()
    for (const berth of [0, 1]) {
      const badge = await page.locator(`.berth[data-berth="${berth}"] .ferry-badge`).boundingBox()
      expect(badge, 'the priority mark is shown').not.toBeNull()
      const parts = [0, 1].flatMap((other) =>
        ['.next-ferry', '.ramp', '.ferry-info', ...(other === berth ? [] : ['.ship-wrap', '.ferry-badge'])].map((part) => `.berth[data-berth="${other}"] ${part}`),
      )
      for (const part of [...parts, '.tip']) {
        {
          const box = await page.locator(part).boundingBox()
          if (!badge || !box) throw new Error('missing box')
          const overlap =
            badge.x < box.x + box.width && box.x < badge.x + badge.width && badge.y < box.y + box.height && box.y < badge.y + badge.height
          expect(overlap, `mark of berth ${berth} overlaps ${part}`).toBe(false)
        }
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

for (const viewport of [
  { width: 2560, height: 1440 },
  { width: 1920, height: 1080 },
]) {
  test(`${viewport.width} × ${viewport.height}: the backdrop is whole in height, the sides continue it blurred`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await open(page, 'rovinj/2')
    const backdrop = await rect(page, '.backdrop')
    expect(backdrop.top, 'nothing cut at the top').toBe(0)
    expect(backdrop.bottom, 'nothing cut at the bottom').toBeCloseTo(viewport.height, 0)
    expect(backdrop.width / backdrop.height).toBeCloseTo(1.5, 3)
    expect(backdrop.left + backdrop.right).toBeCloseTo(viewport.width, 0)
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(viewport.height)
    const fill = await rect(page, '.backdrop-fill')
    expect(fill).toMatchObject({ left: 0, top: 0, width: viewport.width, height: viewport.height })
    await expect(page.locator('.backdrop-fill svg')).toHaveCSS('filter', /blur/)
  })
}

/** The zones of docs/art/PROMPTY.md in fractions of the backdrop, cut to the visible screen. */
const ZONES = {
  portrait: { berths: [0.05, 0.95, 0.07, 0.4], queue: [0.05, 0.95, 0.41, 0.51], 'board-area': [0.04, 0.96, 0.51, 0.88], tools: [0.05, 0.95, 0.88, 1] },
  landscape: { berths: [0.03, 0.47, 0.08, 0.52], queue: [0.03, 0.48, 0.53, 0.66], 'board-area': [0.52, 0.97, 0.08, 0.95], tools: [0, 0.5, 0.66, 1] },
}

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1366, height: 768 },
]) {
  test(`${viewport.width} × ${viewport.height}: ferries, waiting row, grid and boosters lie in their zones of the backdrop`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await open(page, 'rovinj/12')
    const backdrop = await rect(page, '.backdrop')
    expect(backdrop.top).toBe(0)
    const orientation = viewport.width > viewport.height ? 'landscape' : 'portrait'
    for (const [zone, [x0, x1, y0, y1]] of Object.entries(ZONES[orientation])) {
      const box = await rect(page, `.${zone}`)
      const at = (share: number, from: number, size: number) => from + share * size
      expect(box.left, `${zone} left`).toBeGreaterThanOrEqual(Math.max(at(x0, backdrop.left, backdrop.width), 0) - 0.5)
      expect(box.right, `${zone} right`).toBeLessThanOrEqual(Math.min(at(x1, backdrop.left, backdrop.width), viewport.width) + 0.5)
      expect(box.top, `${zone} top`).toBeGreaterThanOrEqual(at(y0, 0, backdrop.height) - 0.5)
      expect(box.bottom, `${zone} bottom`).toBeLessThanOrEqual(at(y1, 0, backdrop.height) + 0.5)
      // Each zone keeps its free place: the quay edge (bottom of the sea) and the zone starts stay on the picture.
      if (zone !== 'tools') expect(box.bottom, `${zone} reaches the end of its free place`).toBeCloseTo(at(y1, 0, backdrop.height), 0)
    }
    // The grid fills its zone across or down, the waiting places the quay across.
    const area = await rect(page, '.board-area')
    const board = await rect(page, '.board')
    expect(Math.max(board.width / area.width, board.height / area.height)).toBeGreaterThan(0.97)
    const queue = await rect(page, '.queue')
    const slots = await rect(page, '.queue-slots')
    expect(slots.width / queue.width).toBeGreaterThan(0.97)
    // The ramps touch the quay edge.
    const sea = await rect(page, '.berths')
    for (const berth of [0, 1]) expect((await rect(page, `.berth[data-berth="${berth}"] .ramp`)).bottom).toBeCloseTo(sea.bottom, 0)
    // Each ferry takes the whole height of the sea or about 40 % of its width.
    for (const berth of [0, 1]) {
      const ship = await rect(page, `.berth[data-berth="${berth}"] .ship-wrap`)
      expect(ship.top - sea.top < 1 || ship.width / sea.width > 0.37, `ferry ${berth} fills the sea`).toBe(true)
    }
  })
}

// Low landscape windows (docs/decisions/LOG.md, 4 Dec 2026): the 6 × 4 grid keeps 44 px cells by reaching beyond its
// zone, the rest stacks on the left, and the page never scrolls.
for (const viewport of [
  { width: 568, height: 320 },
  { width: 640, height: 360 },
  { width: 667, height: 375 },
  { width: 844, height: 390 },
]) {
  test(`${viewport.width} × ${viewport.height} copenhagen/13: the whole 6 × 4 grid, both ferries and every button without scrolling`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await open(page, 'copenhagen/13')
    await expect(page.locator('.board .lot')).toHaveCount(24)
    expect(await screen(page).getAttribute('style')).toContain('--cols: 6; --rows: 4')
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(viewport.height)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width)
    await expect(page.locator('.board')).toBeInViewport({ ratio: 1 })
    for (const berth of [0, 1]) await expect(page.locator(`.berth[data-berth="${berth}"] .ship-wrap`)).toBeInViewport({ ratio: 1 })
    for (const target of await page.locator('.board .lot, .board .car, .tool, .topbar .icon-button').all()) {
      await expect(target).toBeInViewport({ ratio: 1 })
      const box = await target.boundingBox()
      expect(box?.width).toBeGreaterThanOrEqual(44)
      expect(box?.height).toBeGreaterThanOrEqual(44)
    }
    const boxes = await page.evaluate(() =>
      ['.board', '.berth .ship-wrap', '.queue', '.tool', '.topbar > *']
        .flatMap((selector) => [...document.querySelectorAll(selector)].map((element) => ({ selector, rect: element.getBoundingClientRect().toJSON() as DOMRect }))),
    )
    for (const [index, a] of boxes.entries()) {
      for (const b of boxes.slice(index + 1)) {
        const overlap = a.rect.left < b.rect.right - 0.5 && b.rect.left < a.rect.right - 0.5 && a.rect.top < b.rect.bottom - 0.5 && b.rect.top < a.rect.bottom - 0.5
        expect(overlap, `${a.selector} overlaps ${b.selector}`).toBe(false)
      }
    }
  })
}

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
